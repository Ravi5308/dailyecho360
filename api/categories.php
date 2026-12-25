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
    $stmt = db()->query(
        'SELECT id, name, slug, description
         FROM categories
         ORDER BY name ASC'
    );

    jsonResponse([
        'success' => true,
        'categories' => $stmt->fetchAll()
    ]);
} catch (Throwable $error) {
    jsonResponse([
        'success' => false,
        'message' => 'Unable to load categories'
    ], 500);
}
