<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

if (!isset($_FILES['image'])) {
    jsonResponse(['success' => false, 'message' => 'No image selected'], 400);
}

$file = $_FILES['image'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    jsonResponse(['success' => false, 'message' => 'Image upload failed'], 400);
}

if ($file['size'] > 5 * 1024 * 1024) {
    jsonResponse(['success' => false, 'message' => 'Maximum image size is 5 MB'], 413);
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);

$allowed = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif',
];

if (!isset($allowed[$mime])) {
    jsonResponse(['success' => false, 'message' => 'Only JPG, PNG, WEBP and GIF images are allowed'], 415);
}

$projectRoot = dirname(__DIR__);
$relativeDir = '/img/articles/' . date('Y');

$uploadDir = $projectRoot . '/public' . $relativeDir;

if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
    jsonResponse(['success' => false, 'message' => 'Unable to create image folder'], 500);
}

$originalName = pathinfo($file['name'], PATHINFO_FILENAME);

// Make the filename URL-friendly and safe
$baseName = preg_replace(
    '/[^a-zA-Z0-9_-]+/',
    '-',
    $originalName
);

$baseName = trim($baseName, '-_');

if ($baseName === '') {
    $baseName = 'article-image';
}

// Use the verified extension based on MIME type
$extension = $allowed[$mime];

$filename = $baseName . '.' . $extension;
$destination = $uploadDir . '/' . $filename;

// Avoid overwriting existing images
$counter = 1;

while (file_exists($destination)) {
    $filename = $baseName . '-' . $counter . '.' . $extension;
    $destination = $uploadDir . '/' . $filename;
    $counter++;
}

if (!move_uploaded_file($file['tmp_name'], $destination)) {
    jsonResponse(['success' => false, 'message' => 'Unable to save image'], 500);
}

$relativePath = '/public' . $relativeDir . '/' . $filename;

try {
    $stmt = db()->prepare(
        'INSERT INTO media (filename, file_path, mime_type, file_size)
         VALUES (:filename, :file_path, :mime_type, :file_size)'
    );

    $stmt->execute([
        'filename' => $filename,
        'file_path' => $relativePath,
        'mime_type' => $mime,
        'file_size' => (int) $file['size'],
    ]);
} catch (Throwable $e) {
    if (is_file($destination)) {
        unlink($destination);
    }

    jsonResponse(['success' => false, 'message' => 'Unable to save image information'], 500);
}

jsonResponse([
    'success' => true,
    'message' => 'Image uploaded successfully',
    'image' => [
        'id' => (int) db()->lastInsertId(),
        'filename' => $filename,
        'url' => $relativePath,
        'mime_type' => $mime,
        'file_size' => (int) $file['size'],
    ],
], 201);
