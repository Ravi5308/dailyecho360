<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    jsonResponse([
        'success' => false,
        'message' => 'Method not allowed'
    ], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input) || empty($input['id']) || !ctype_digit((string)$input['id'])) {
    jsonResponse([
        'success' => false,
        'message' => 'Invalid media ID'
    ], 422);
}

$id = (int)$input['id'];
$pdo = db();

try {
    $pdo->beginTransaction();

    // Find the image
    $stmt = $pdo->prepare(
        'SELECT file_path FROM media WHERE id = :id LIMIT 1'
    );
    $stmt->execute(['id' => $id]);
    $media = $stmt->fetch();

    if (!$media) {
        $pdo->rollBack();
        jsonResponse([
            'success' => false,
            'message' => 'Image not found'
        ], 404);
    }

    $filePath = $media['file_path'];

    // Prevent deletion of images used as article featured images
    $used = $pdo->prepare(
        'SELECT COUNT(*) FROM articles WHERE featured_image = :path'
    );
    $used->execute(['path' => $filePath]);

    if ((int)$used->fetchColumn() > 0) {
        $pdo->rollBack();
        jsonResponse([
            'success' => false,
            'message' => 'This image is being used by an article and cannot be deleted'
        ], 409);
    }

    // Allow only files generated in the article upload directory
    if (!preg_match(
        '#^/public/img/articles/\d{4}/[a-f0-9]{32}\.(jpg|jpeg|png|webp|gif)$#i',
        $filePath
    )) {
        $pdo->rollBack();
        jsonResponse([
            'success' => false,
            'message' => 'Invalid image path'
        ], 400);
    }

    $publicDir = realpath(dirname(__DIR__) . '/public');

    if ($publicDir === false) {
        throw new RuntimeException('Public directory not found');
    }

    $absolutePath = $publicDir . $filePath;
    $realFile = realpath($absolutePath);

    if ($realFile !== false) {
        if (
            !str_starts_with($realFile, $publicDir . DIRECTORY_SEPARATOR) ||
            !is_file($realFile)
        ) {
            throw new RuntimeException('Invalid physical image path');
        }

        if (!unlink($realFile)) {
            throw new RuntimeException('Unable to delete image file');
        }
    }

    // Delete the database record
    $delete = $pdo->prepare('DELETE FROM media WHERE id = :id');
    $delete->execute(['id' => $id]);

    $pdo->commit();

    jsonResponse([
        'success' => true,
        'message' => 'Image deleted successfully'
    ]);

} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    jsonResponse([
        'success' => false,
        'message' => 'Unable to delete image'
    ], 500);
}
