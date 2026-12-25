<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed'
    ], 405);
}

try {
    $stmt = db()->query(
        'SELECT
            id,
            filename,
            file_path,
            mime_type,
            file_size,
            alt_text,
            credit,
            width,
            height,
            uploaded_at
         FROM media
         ORDER BY uploaded_at DESC, id DESC'
    );

    $rows = $stmt->fetchAll();

    $media = array_map(static function (array $row): array {
        return [
            'id' => (string) $row['id'],
            'file' => $row['file_path'],
            'alt' => $row['alt_text'] ?? $row['filename'],
            'credit' => $row['credit'] ?? 'DailyEcho360',
            'width' => (int) ($row['width'] ?? 0),
            'height' => (int) ($row['height'] ?? 0),
            'sizeKb' => (int) round((int) $row['file_size'] / 1024),
            'uploadedAt' => $row['uploaded_at'],
            'usedIn' => 0
        ];
    }, $rows);

    jsonResponse([
        'success' => true,
        'media' => $media
    ]);

} catch (Throwable $e) {
    jsonResponse([
        'success' => false,
        'message' => 'Unable to retrieve media library'
    ], 500);
}
