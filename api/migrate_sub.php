<?php
require 'config.php';

$db = getDB();

try {
    // 1. subcategories 테이블 생성
    $db->exec("CREATE TABLE IF NOT EXISTS subcategories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        categoryId INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        `order` INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    // 2. prompts 테이블에 subcategoryId 추가
    try {
        $db->exec("ALTER TABLE prompts ADD COLUMN subcategoryId INT NOT NULL DEFAULT 0 AFTER categoryId");
    } catch (Exception $e) {
        // 이미 존재하면 무시
    }

    // 3. 기존 프롬프트의 tags를 읽어서 서브카테고리로 자동 변환
    $stmt = $db->query("SELECT id, categoryId, tags FROM prompts");
    $prompts = $stmt->fetchAll();

    $insertedSubs = []; // "categoryId_name" => id

    foreach ($prompts as $p) {
        $tags = json_decode($p['tags'], true) ?: [];
        if (count($tags) > 0) {
            $firstTag = $tags[0]; // 첫 번째 태그를 2차 카테고리로 지정
            $key = $p['categoryId'] . '_' . $firstTag;

            if (!isset($insertedSubs[$key])) {
                // 서브 카테고리가 존재하는지 확인
                $sCheck = $db->prepare("SELECT id FROM subcategories WHERE categoryId = ? AND name = ?");
                $sCheck->execute([$p['categoryId'], $firstTag]);
                $sRow = $sCheck->fetch();

                if ($sRow) {
                    $subId = $sRow['id'];
                } else {
                    $sInsert = $db->prepare("INSERT INTO subcategories (categoryId, name, `order`) VALUES (?, ?, 0)");
                    $sInsert->execute([$p['categoryId'], $firstTag]);
                    $subId = $db->lastInsertId();
                }
                $insertedSubs[$key] = $subId;
            } else {
                $subId = $insertedSubs[$key];
            }

            // 프롬프트 업데이트
            $db->prepare("UPDATE prompts SET subcategoryId = ? WHERE id = ?")->execute([$subId, $p['id']]);
        }
    }

    echo json_encode(['ok' => true, 'message' => 'DB 스키마 업데이트 및 2차 카테고리 마이그레이션 완료']);
} catch (Exception $e) {
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
