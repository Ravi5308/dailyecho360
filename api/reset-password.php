<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed'
    ], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

$token = trim((string)($input['token'] ?? ''));
$password = (string)($input['password'] ?? '');

if (!preg_match('/^[a-f0-9]{64}$/', $token)) {
    jsonResponse([
        'success' => false,
        'message' => 'This password reset link is invalid or has expired.'
    ], 400);
}

if (strlen($password) < 12) {
    jsonResponse([
        'success' => false,
        'message' => 'Password must contain at least 12 characters.'
    ], 400);
}

if (strlen($password) > 4096) {
    jsonResponse([
        'success' => false,
        'message' => 'Password is too long.'
    ], 400);
}

try {
    $pdo = db();
    $tokenHash = hash('sha256', $token);

    $pdo->beginTransaction();

    $stmt = $pdo->prepare(
        'SELECT id, admin_id
         FROM admin_password_resets
         WHERE token_hash = :token_hash
           AND used_at IS NULL
           AND expires_at > UTC_TIMESTAMP()
         LIMIT 1
         FOR UPDATE'
    );

    $stmt->execute(['token_hash' => $tokenHash]);
    $reset = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$reset) {
        $pdo->rollBack();

        jsonResponse([
            'success' => false,
            'message' => 'This password reset link is invalid or has expired.'
        ], 400);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $update = $pdo->prepare(
        'UPDATE admins
         SET password_hash = :password_hash
         WHERE id = :admin_id'
    );

    $update->execute([
        'password_hash' => $passwordHash,
        'admin_id' => $reset['admin_id']
    ]);

    if ($update->rowCount() !== 1) {
        throw new RuntimeException('Admin password update failed.');
    }

    $markUsed = $pdo->prepare(
        'UPDATE admin_password_resets
         SET used_at = UTC_TIMESTAMP()
         WHERE id = :id'
    );

    $markUsed->execute(['id' => $reset['id']]);

    $deleteOthers = $pdo->prepare(
        'DELETE FROM admin_password_resets
         WHERE admin_id = :admin_id AND id != :id'
    );

    $deleteOthers->execute([
        'admin_id' => $reset['admin_id'],
        'id' => $reset['id']
    ]);

    $pdo->commit();

    jsonResponse([
        'success' => true,
        'message' => 'Your password has been reset successfully. Please sign in.'
    ]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log('Password reset error: ' . $e->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Unable to reset your password right now. Please try again.'
    ], 500);
}
