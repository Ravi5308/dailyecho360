<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$email = strtolower(trim((string)($input['email'] ?? '')));

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse([
        'success' => false,
        'message' => 'Please enter a valid email address.'
    ], 400);
}

$genericMessage = 'If this email address is registered, a password reset link will be sent shortly.';

try {
    $pdo = db();

// Clean up old rate-limit records.
$pdo->exec(
    'DELETE FROM admin_password_reset_attempts
     WHERE attempted_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 24 HOUR)'
);

// Create privacy-preserving keys for the email and IP.
$clientIp = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

$rateKeys = [
    hash('sha256', 'ip:' . $clientIp) => 10,
    hash('sha256', 'email:' . $email) => 3
];

$rateLimited = false;

$rateCheck = $pdo->prepare(
    'SELECT COUNT(*)
     FROM admin_password_reset_attempts
     WHERE request_key = :request_key
       AND attempted_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 HOUR)'
);

$rateInsert = $pdo->prepare(
    'INSERT INTO admin_password_reset_attempts
     (request_key, attempted_at)
     VALUES (:request_key, UTC_TIMESTAMP())'
);

foreach ($rateKeys as $requestKey => $limit) {
    $rateCheck->execute(['request_key' => $requestKey]);
    $attempts = (int)$rateCheck->fetchColumn();

    $rateInsert->execute(['request_key' => $requestKey]);

    if ($attempts >= $limit) {
        $rateLimited = true;
    }
    }

    if ($rateLimited) {
        jsonResponse([
            'success' => true,
            'message' => $genericMessage
        ]);
    }

    $stmt = $pdo->prepare(
        'SELECT id, email FROM admins WHERE email = :email LIMIT 1'
    );
    $stmt->execute(['email' => $email]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($admin) {
        $rawToken = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $rawToken);

        $pdo->beginTransaction();

        $delete = $pdo->prepare(
            'DELETE FROM admin_password_resets WHERE admin_id = :admin_id'
        );
        $delete->execute(['admin_id' => $admin['id']]);

        $insert = $pdo->prepare(
            'INSERT INTO admin_password_resets
             (admin_id, token_hash, expires_at)
             VALUES (:admin_id, :token_hash, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE))'
        );

        $insert->execute([
            'admin_id' => $admin['id'],
            'token_hash' => $tokenHash
        ]);

        $pdo->commit();

        $resetUrl = 'https://dailyecho360.com/admin?token='
            . urlencode($rawToken);

        $mailConfig = require __DIR__ . '/mail-config.php';

        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host = $mailConfig['host'];
        $mail->SMTPAuth = true;
        $mail->Username = $mailConfig['username'];
        $mail->Password = $mailConfig['password'];
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port = (int)$mailConfig['port'];

        $mail->setFrom(
            $mailConfig['from_email'],
            $mailConfig['from_name']
        );

        $mail->addAddress($admin['email']);
        $mail->isHTML(true);
        $mail->Subject = 'DailyEcho360 Admin Password Reset';

        $mail->Body = '
            <p>Hello,</p>
            <p>We received a request to reset your DailyEcho360 admin password.</p>
            <p><a href="' . htmlspecialchars($resetUrl, ENT_QUOTES, 'UTF-8') . '">
                Reset your password
            </a></p>
            <p>This link expires in 30 minutes and can only be used once.</p>
            <p>If you did not request this, you can ignore this email.</p>
        ';

        $mail->AltBody =
            "Reset your DailyEcho360 password using this link:\n"
            . $resetUrl
            . "\nThis link expires in 30 minutes.";

        $mail->send();
    }

    jsonResponse([
        'success' => true,
        'message' => $genericMessage
    ]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log('Password recovery error: ' . $e->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Unable to process your request right now. Please try again later.'
    ], 500);
}

