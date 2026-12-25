<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed'
    ], 405);
}

try {
    $pdo = db();

    $stmt = $pdo->query(
        'SELECT id, name, role, initials FROM authors ORDER BY name ASC'
    );

    jsonResponse([
        'success' => true,
        'authors' => $stmt->fetchAll(PDO::FETCH_ASSOC)
    ]);

} catch (Throwable $e) {
    jsonResponse([
        'success' => false,
        'message' => 'Unable to load authors'
    ], 500);
}
