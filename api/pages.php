<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

requireAdmin();

$storageFile = __DIR__ . '/storage/pages.json';

function loadPages(string $file): array
{
    if (!file_exists($file)) {
        return [];
    }

    $content = file_get_contents($file);

    if ($content === false) {
        jsonResponse(['success' => false, 'message' => 'Unable to read pages file'], 500);
    }

    $pages = json_decode($content, true);

    if (!is_array($pages)) {
        jsonResponse(['success' => false, 'message' => 'Invalid pages JSON file'], 500);
    }

    return $pages;
}

function savePages(string $file, array $pages): void
{
    $json = json_encode(
        $pages,
        JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
    );

    if ($json === false || file_put_contents($file, $json, LOCK_EX) === false) {
        jsonResponse(['success' => false, 'message' => 'Unable to save pages'], 500);
    }
}

function validatePage(array $data): array
{
    $title = trim((string) ($data['title'] ?? ''));
    $slug = trim((string) ($data['slug'] ?? ''));
    $content = (string) ($data['content'] ?? '');
    $status = $data['status'] ?? 'draft';
    $inFooter = $data['inFooter'] ?? false;

    if ($title === '') {
        jsonResponse(['success' => false, 'message' => 'Page title is required'], 422);
    }

    if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug)) {
        jsonResponse(['success' => false, 'message' => 'Invalid page URL slug'], 422);
    }

    if (!in_array($status, ['published', 'draft'], true)) {
        jsonResponse(['success' => false, 'message' => 'Invalid page status'], 422);
    }

    if (!is_bool($inFooter)) {
        jsonResponse(['success' => false, 'message' => 'Invalid footer setting'], 422);
    }

    return [
        'title' => $title,
        'slug' => $slug,
        'content' => $content,
        'status' => $status,
        'inFooter' => $inFooter,
    ];
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    $pages = loadPages($storageFile);

    if ($method === 'GET') {
        jsonResponse([
            'success' => true,
            'pages' => $pages,
        ]);
    }

    if ($method === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);

        if (!is_array($data)) {
            jsonResponse(['success' => false, 'message' => 'Invalid request data'], 400);
        }

        $page = validatePage($data);

        foreach ($pages as $existing) {
            if (($existing['slug'] ?? '') === $page['slug']) {
                jsonResponse(['success' => false, 'message' => 'This page URL already exists'], 409);
            }
        }

        $page['id'] = 'p' . bin2hex(random_bytes(6));
        $page['updatedAt'] = gmdate('c');

        $pages[] = $page;
        savePages($storageFile, $pages);

        jsonResponse([
            'success' => true,
            'message' => 'Page created successfully',
            'page' => $page,
        ], 201);
    }

    if ($method === 'PUT') {
        $data = json_decode(file_get_contents('php://input'), true);

        if (!is_array($data) || empty($data['id'])) {
            jsonResponse(['success' => false, 'message' => 'Page ID is required'], 400);
        }

        $id = (string) $data['id'];
        $updatedPage = validatePage($data);
        $found = false;

        foreach ($pages as $index => $existing) {
            if (($existing['id'] ?? '') !== $id) {
                continue;
            }

            foreach ($pages as $otherIndex => $otherPage) {
                if (
                    $otherIndex !== $index &&
                    ($otherPage['slug'] ?? '') === $updatedPage['slug']
                ) {
                    jsonResponse(['success' => false, 'message' => 'This page URL already exists'], 409);
                }
            }

            $updatedPage['id'] = $id;
            $updatedPage['updatedAt'] = gmdate('c');

            $pages[$index] = $updatedPage;
            $found = true;
            break;
        }

        if (!$found) {
            jsonResponse(['success' => false, 'message' => 'Page not found'], 404);
        }

        savePages($storageFile, $pages);

        jsonResponse([
            'success' => true,
            'message' => 'Page updated successfully',
            'page' => $updatedPage,
        ]);
    }

    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);

} catch (Throwable $error) {
    error_log('Pages API error: ' . $error->getMessage());

    jsonResponse([
        'success' => false,
        'message' => 'An unexpected error occurred',
    ], 500);
}
