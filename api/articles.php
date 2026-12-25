<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
function resolveCategoryId(PDO $pdo, array $input): ?int
{
    $slug = trim($input['category_slug'] ?? '');

    if ($slug !== '') {
        $stmt = $pdo->prepare(
            'SELECT id FROM categories WHERE slug = :slug LIMIT 1'
        );
        $stmt->execute(['slug' => $slug]);

        $categoryId = $stmt->fetchColumn();

        if ($categoryId === false) {
            jsonResponse([
                'success' => false,
                'message' => 'Invalid article category'
            ], 422);
        }

        return (int) $categoryId;
    }

    if (!empty($input['category_id'])) {
        return (int) $input['category_id'];
    }

    return null;
}
requireAdmin();

$method = $_SERVER['REQUEST_METHOD'];

try {
    $pdo = db();

    // GET: List all articles or fetch one article by ID
    if ($method === 'GET') {
        $id = $_GET['id'] ?? null;

        if ($id !== null) {
            $stmt = $pdo->prepare(
                'SELECT a.*, c.name AS category_name, c.slug AS category_slug
                 FROM articles a
                 LEFT JOIN categories c ON c.id = a.category_id
                 WHERE a.id = :id LIMIT 1'
            );
            $stmt->execute(['id' => $id]);
            $article = $stmt->fetch();

            if (!$article) {
                jsonResponse([
                    'success' => false,
                    'message' => 'Article not found'
                ], 404);
            }

            jsonResponse(['success' => true, 'article' => $article]);
        }

        $stmt = $pdo->query(
            'SELECT a.*, c.name AS category_name, c.slug AS category_slug
             FROM articles a
             LEFT JOIN categories c ON c.id = a.category_id
             ORDER BY a.updated_at DESC'
        );

        jsonResponse([
            'success' => true,
            'articles' => $stmt->fetchAll()
        ]);
    }

    // Read JSON request body for POST, PUT and DELETE
    if (!in_array($method, ['POST', 'PUT', 'DELETE'], true)) {
        jsonResponse([
            'success' => false,
            'message' => 'Method not allowed'
        ], 405);
    }

    $input = json_decode(file_get_contents('php://input'), true);

    if (!is_array($input)) {
        jsonResponse([
            'success' => false,
            'message' => 'Invalid request data'
        ], 400);
    }

    // POST: Create article
    if ($method === 'POST') {
        $title = trim($input['title'] ?? '');
        $slug = trim($input['slug'] ?? '');

        if ($title === '' || $slug === '') {
            jsonResponse([
                'success' => false,
                'message' => 'Title and slug are required'
            ], 422);
        }

        $status = $input['status'] ?? 'draft';
        $allowedStatuses = ['draft', 'published', 'scheduled', 'review', 'archived'];

        if (!in_array($status, $allowedStatuses, true)) {
            jsonResponse(['success' => false, 'message' => 'Invalid status'], 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO articles
             (category_id, title, slug, excerpt, content, featured_image,
              image_caption, author, status, published_at, breaking,
              featured, live, tags, views)
             VALUES
             (:category_id, :title, :slug, :excerpt, :content, :featured_image,
              :image_caption, :author, :status, :published_at, :breaking,
              :featured, :live, :tags, :views)'
        );

        $stmt->execute([
            'category_id' => resolveCategoryId($pdo, $input),
            'title' => $title,
            'slug' => $slug,
            'excerpt' => $input['excerpt'] ?? null,
            'content' => $input['content'] ?? '[]',
            'featured_image' => $input['featured_image'] ?? null,
            'image_caption' => $input['image_caption'] ?? null,
            'author' => $input['author'] ?? null,
            'status' => $status,
            'published_at' => $input['published_at'] ?? null,
            'breaking' => !empty($input['breaking']) ? 1 : 0,
            'featured' => !empty($input['featured']) ? 1 : 0,
            'live' => !empty($input['live']) ? 1 : 0,
            'tags' => json_encode($input['tags'] ?? []),
            'views' => max(0, (int)($input['views'] ?? 0))
        ]);

        jsonResponse([
            'success' => true,
            'message' => 'Article created',
            'id' => (string)$pdo->lastInsertId()
        ], 201);
    }

    // PUT: Update article
    if ($method === 'PUT') {
        $id = $input['id'] ?? null;

        if (!$id) {
            jsonResponse(['success' => false, 'message' => 'Article ID is required'], 422);
        }

        $status = $input['status'] ?? 'draft';
        $allowedStatuses = ['draft', 'published', 'scheduled', 'review', 'archived'];

        if (!in_array($status, $allowedStatuses, true)) {
            jsonResponse(['success' => false, 'message' => 'Invalid status'], 422);
        }

        $stmt = $pdo->prepare(
            'UPDATE articles SET
                category_id = :category_id,
                title = :title,
                slug = :slug,
                excerpt = :excerpt,
                content = :content,
                featured_image = :featured_image,
                image_caption = :image_caption,
                author = :author,
                status = :status,
                published_at = :published_at,
                breaking = :breaking,
                featured = :featured,
                live = :live,
                tags = :tags,
                views = :views
             WHERE id = :id'
        );

        $stmt->execute([
            'id' => $id,
            'category_id' => resolveCategoryId($pdo, $input),
            'title' => trim($input['title'] ?? ''),
            'slug' => trim($input['slug'] ?? ''),
            'excerpt' => $input['excerpt'] ?? null,
            'content' => $input['content'] ?? '[]',
            'featured_image' => $input['featured_image'] ?? null,
            'image_caption' => $input['image_caption'] ?? null,
            'author' => $input['author'] ?? null,
            'status' => $status,
            'published_at' => $input['published_at'] ?? null,
            'breaking' => !empty($input['breaking']) ? 1 : 0,
            'featured' => !empty($input['featured']) ? 1 : 0,
            'live' => !empty($input['live']) ? 1 : 0,
            'tags' => json_encode($input['tags'] ?? []),
            'views' => max(0, (int)($input['views'] ?? 0))
        ]);

        jsonResponse([
            'success' => true,
            'message' => 'Article updated'
        ]);
    }

    // DELETE: Delete article
    if ($method === 'DELETE') {
        $id = $input['id'] ?? null;

        if (!$id) {
            jsonResponse(['success' => false, 'message' => 'Article ID is required'], 422);
        }

        $stmt = $pdo->prepare('DELETE FROM articles WHERE id = :id');
        $stmt->execute(['id' => $id]);

        jsonResponse([
            'success' => true,
            'message' => 'Article deleted'
        ]);
    }

} catch (PDOException $e) {
    error_log($e->getMessage());

    if ($e->getCode() === '23000') {
        jsonResponse([
            'success' => false,
            'message' => 'An article with this slug may already exist'
        ], 409);
    }

    jsonResponse(['success' => false, 'message' => 'Database error'], 500);

} catch (Throwable $e) {
    error_log($e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Server error'], 500);
}
