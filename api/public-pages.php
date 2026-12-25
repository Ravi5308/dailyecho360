<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed',
    ], 405);
}

$storageFile = __DIR__ . '/storage/pages.json';

if (!file_exists($storageFile)) {
    jsonResponse([
        'success' => false,
        'message' => 'Pages file not found',
    ], 500);
}

$content = file_get_contents($storageFile);

if ($content === false) {
    jsonResponse([
        'success' => false,
        'message' => 'Unable to read pages',
    ], 500);
}

$pages = json_decode($content, true);

if (!is_array($pages)) {
    jsonResponse([
        'success' => false,
        'message' => 'Invalid pages data',
    ], 500);
}

$publishedPages = array_values(array_filter(
    $pages,
    fn ($page) => ($page['status'] ?? '') === 'published'
));

$slug = trim((string) ($_GET['slug'] ?? ''));

if ($slug !== '') {
    foreach ($publishedPages as $page) {
        if (($page['slug'] ?? '') === $slug) {
            jsonResponse([
                'success' => true,
                'page' => $page,
            ]);
        }
    }

    jsonResponse([
        'success' => false,
        'message' => 'Page not found',
    ], 404);
}

jsonResponse([
    'success' => true,
    'pages' => $publishedPages,
]);
