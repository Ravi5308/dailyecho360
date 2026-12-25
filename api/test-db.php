
<?php

require_once __DIR__ . '/config.php';

try {
    $pdo = db();

    $stmt = $pdo->query("SELECT DATABASE()");
    $database = $stmt->fetchColumn();

    echo "Database connection successful!<br>";
    echo "Connected database: " . htmlspecialchars($database);

} catch (PDOException $e) {
    error_log("DailyEcho360 database error: " . $e->getMessage());

    http_response_code(500);

    echo "Database connection failed.<br>";
    echo "Please check the Hostinger PHP error log.";
    echo " Error code: " . htmlspecialchars((string) $e->getCode());
}
