<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    jsonResponse(['success' => false, 'message' => 'Invalid request data'], 400);
}

$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
$alt = trim($input['alt'] ?? '');
$credit = trim($input['credit'] ?? '');

if (!$id || $alt === '') {
    jsonResponse(['success' => false, 'message' => 'Valid image ID and alt text are required'], 422);
}

if (mb_strlen($alt) > 500 || mb_strlen($credit) > 255) {
    jsonResponse(['success' => false, 'message' => 'Image details are too long'], 422);
}

try {
    $stmt = db()->prepare(
        'UPDATE media
         SET alt_text = :alt_text, credit = :credit
         WHERE id = :id'
    );

    $stmt->execute([
        'alt_text' => $alt,
        'credit' => $credit,
        'id' => $id,
    ]);

    if ($stmt->rowCount() === 0) {
        $check = db()->prepare('SELECT id FROM media WHERE id = :id');
        $check->execute(['id' => $id]);

        if (!$check->fetch()) {
            jsonResponse(['success' => false, 'message' => 'Image not found'], 404);
        }
    }

    jsonResponse([
        'success' => true,
        'message' => 'Image details updated successfully',
    ]);

} catch (Throwable $e) {
    jsonResponse([
        'success' => false,
        'message' => 'Unable to update image details',
    ], 500);
}
