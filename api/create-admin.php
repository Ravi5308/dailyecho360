<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
$allowedHosts = ['127.0.0.1', '::1'];

if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', $allowedHosts, true)) {
    jsonResponse(['success' => false, 'message' => 'Forbidden'], 403);
}
header('Content-Type: application/json; charset=utf-8');

// Only allow setup if no admin account exists.
try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
    }

    if ((int) db()->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0) {
        jsonResponse(['success' => false, 'message' => 'Admin account already exists'], 403);
    }

    $input = json_decode(file_get_contents('php://input'), true);

    if (!is_array($input)) {
        jsonResponse(['success' => false, 'message' => 'Invalid request'], 400);
    }

    $username = trim($input['username'] ?? '');
    $password = $input['password'] ?? '';

    if ($username !== 'admin') {
        jsonResponse(['success' => false, 'message' => 'Username must be admin'], 400);
    }

    if (!is_string($password) || strlen($password) < 12) {
        jsonResponse(['success' => false, 'message' => 'Password must be at least 12 characters'], 400);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    $stmt = db()->prepare(
        'INSERT INTO admins (username, password_hash) VALUES (:username, :password_hash)'
    );

    $stmt->execute([
        'username' => $username,
        'password_hash' => $hash
    ]);

    jsonResponse(['success' => true, 'message' => 'Admin account created']);

} catch (Throwable $e) {
    error_log($e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Server error'], 500);
}