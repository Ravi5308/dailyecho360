<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    jsonResponse(['success' => false, 'message' => 'Invalid request'], 400);
}

$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';

if ($username === '' || $password === '') {
    jsonResponse(['success' => false, 'message' => 'Username and password are required'], 400);
}

try {
    $stmt = db()->prepare(
        'SELECT id, username, password_hash FROM admins WHERE username = :username LIMIT 1'
    );

    $stmt->execute(['username' => $username]);
    $admin = $stmt->fetch();

    if (!$admin || !password_verify($password, $admin['password_hash'])) {
        jsonResponse(['success' => false, 'message' => 'Invalid username or password'], 401);
    }

    session_regenerate_id(true);

    $_SESSION['admin_id'] = (int) $admin['id'];
    $_SESSION['admin_username'] = $admin['username'];
    session_write_close();
    jsonResponse([
        'success' => true,
        'admin' => [
            'id' => (int) $admin['id'],
            'username' => $admin['username']
        ]
    ]);

} catch (Throwable $e) {
    error_log($e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Server error'], 500);
}
