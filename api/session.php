<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
jsonResponse([
    'success' => true,
    'authenticated' => !empty($_SESSION['admin_id']),
    'admin' => !empty($_SESSION['admin_id'])
        ? [
            'id' => (int) $_SESSION['admin_id'],
            'username' => $_SESSION['admin_username']
        ]
        : null
]);