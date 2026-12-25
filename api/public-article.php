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
    $slug = trim($_GET['slug'] ?? '');

    if ($slug === '') {
        jsonResponse([
            'success' => false,
            'message' => 'Article slug is required'
        ], 400);
    }

    $stmt = db()->prepare(
        'SELECT
            a.id,
            a.title,
            a.slug,
            a.excerpt,
            a.content,
            a.featured_image,
            a.image_caption,
            a.author,
            a.status,
            a.published_at,
            a.updated_at,
            a.breaking,
            a.featured,
            a.live,
            a.tags,
            a.views,
            c.name AS category_name,
            c.slug AS category_slug
         FROM articles a
         INNER JOIN categories c ON c.id = a.category_id
         WHERE a.slug = :slug
           AND a.status = "published"
         LIMIT 1'
    );

    $stmt->execute(['slug' => $slug]);
    $article = $stmt->fetch();

    if (!$article) {
        jsonResponse([
            'success' => false,
            'message' => 'Article not found'
        ], 404);
    }

    jsonResponse([
        'success' => true,
        'article' => $article
    ]);

} catch (Throwable $error) {
    error_log($error->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Unable to load article'
    ], 500);
}
