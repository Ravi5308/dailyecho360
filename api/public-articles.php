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

    $slug = trim($_GET['section'] ?? '');

    if ($slug === '') {
    // Get all published articles for the homepage
    $articleStmt = $pdo->query(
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
         WHERE a.status = "published"
         ORDER BY a.published_at DESC, a.updated_at DESC'
    );

    jsonResponse([
        'success' => true,
        'section' => null,
        'articles' => $articleStmt->fetchAll()
    ]);
}

    // Get category details
    $categoryStmt = $pdo->prepare(
        'SELECT id, name, slug, description
         FROM categories
         WHERE slug = :slug
         LIMIT 1'
    );

    $categoryStmt->execute(['slug' => $slug]);
    $category = $categoryStmt->fetch();

    if (!$category) {
        jsonResponse([
            'success' => false,
            'message' => 'Category not found'
        ], 404);
    }

    // Get published articles for this category
    $articleStmt = $pdo->prepare(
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
         WHERE c.slug = :slug
           AND a.status = "published"
         ORDER BY a.published_at DESC, a.updated_at DESC'
    );

    $articleStmt->execute(['slug' => $slug]);

    jsonResponse([
        'success' => true,
        'section' => $category,
        'articles' => $articleStmt->fetchAll()
    ]);

} catch (Throwable $error) {
    error_log($error->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'Unable to load published articles'
    ], 500);
}
