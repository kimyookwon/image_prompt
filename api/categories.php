<?php
require 'config.php';

$action = $_GET['action'] ?? '';
$id = $_GET['id'] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

$db = getDB();

function getPwd() {
    return $_SERVER['HTTP_X_ADMIN_PWD'] ?? '';
}

if ($method === 'GET') {
    $stmt = $db->query("SELECT * FROM categories ORDER BY `order` ASC");
    $rows = $stmt->fetchAll();
    echo json_encode(['ok' => true, 'data' => $rows]);
    exit;
}

if ($method === 'POST') {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // 권한 체크
    $pwd = getPwd();
    if (!$pwd && isset($data['pwd'])) {
        $pwd = $data['pwd'];
    }

    if ($pwd !== '114+korea') {
        echo json_encode(['ok' => false, 'error' => '권한이 없습니다.']);
        exit;
    }

    if ($action === 'delete' && $id) {
        $db->prepare("DELETE FROM categories WHERE id = ?")->execute([$id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'update' && $id) {
        $db->prepare("UPDATE categories SET name = ?, `order` = ? WHERE id = ?")
           ->execute([$data['name'], $data['order'] ?? 0, $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    // Insert
    $db->prepare("INSERT INTO categories (name, `order`) VALUES (?, ?)")
       ->execute([$data['name'], $data['order'] ?? 0]);
    echo json_encode(['ok' => true, 'id' => $db->lastInsertId()]);
    exit;
}
