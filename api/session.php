<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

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