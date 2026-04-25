<?php
require 'config.php';

$db = getDB();

try {
    // Categories Table
    $db->exec("CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        `order` INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    // Prompts Table
    $db->exec("CREATE TABLE IF NOT EXISTS prompts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        jsonRaw TEXT,
        parsed TEXT,
        categoryId INT NOT NULL,
        tags TEXT,
        keywords TEXT,
        imagePath VARCHAR(255),
        thumbnailPath VARCHAR(255),
        mimeType VARCHAR(50),
        createdAt BIGINT NOT NULL,
        updatedAt BIGINT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    // 초기 카테고리 삽입
    $stmt = $db->query("SELECT COUNT(*) FROM categories");
    if ($stmt->fetchColumn() == 0) {
        $db->exec("INSERT INTO categories (name, `order`) VALUES 
            ('실사(Photorealistic)', 1),
            ('3D/렌더(3D Render)', 2),
            ('인테리어(Interior)', 3),
            ('웹 UI(Web UI)', 4)");
    }

    echo json_encode(['ok' => true, 'message' => 'DB 테이블이 성공적으로 생성되었습니다.']);
} catch (Exception $e) {
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
