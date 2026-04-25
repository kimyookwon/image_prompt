<?php
require 'config.php';

$action = $_GET['action'] ?? '';
$id = $_GET['id'] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

$db = getDB();

function getPwd() {
    return $_SERVER['HTTP_X_ADMIN_PWD'] ?? $_POST['pwd'] ?? '';
}

// -------------------------------------------------------------
// GET: 프롬프트 목록 또는 단건 조회
// -------------------------------------------------------------
if ($method === 'GET') {
    if ($id) {
        $stmt = $db->prepare("SELECT * FROM prompts WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if ($row) {
            $row['parsed'] = json_decode($row['parsed'], true);
            $row['tags'] = json_decode($row['tags'], true);
            $row['keywords'] = json_decode($row['keywords'], true);
            echo json_encode(['ok' => true, 'data' => $row]);
        } else {
            echo json_encode(['ok' => false, 'error' => 'Not found']);
        }
        exit;
    }

    $categoryId = $_GET['categoryId'] ?? null;
    $subcategoryId = $_GET['subcategoryId'] ?? null;
    $queryStr = $_GET['query'] ?? null;
    $tagsStr = $_GET['tags'] ?? null;
    $sortBy = $_GET['sortBy'] ?? 'createdAt-desc';

    $where = [];
    $params = [];

    if ($categoryId) {
        $where[] = "categoryId = ?";
        $params[] = $categoryId;
    }
    
    if ($subcategoryId) {
        $where[] = "subcategoryId = ?";
        $params[] = $subcategoryId;
    }
    
    if ($queryStr) {
        $where[] = "(title LIKE ? OR jsonRaw LIKE ? OR tags LIKE ?)";
        $params[] = "%$queryStr%";
        $params[] = "%$queryStr%";
        $params[] = "%$queryStr%";
    }

    $sql = "SELECT * FROM prompts";
    if (count($where) > 0) {
        $sql .= " WHERE " . implode(" AND ", $where);
    }

    if ($sortBy === 'createdAt-desc') $sql .= " ORDER BY createdAt DESC";
    else if ($sortBy === 'createdAt-asc') $sql .= " ORDER BY createdAt ASC";
    else if ($sortBy === 'title-asc') $sql .= " ORDER BY title ASC";

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $tagsFilter = $tagsStr ? explode(',', $tagsStr) : [];
    $result = [];
    
    foreach ($rows as $row) {
        $row['parsed'] = json_decode($row['parsed'], true) ?: [];
        $row['tags'] = json_decode($row['tags'], true) ?: [];
        $row['keywords'] = json_decode($row['keywords'], true) ?: [];
        
        if (!empty($tagsFilter)) {
            $hasAllTags = true;
            foreach ($tagsFilter as $t) {
                if (!in_array($t, $row['tags'])) {
                    $hasAllTags = false;
                    break;
                }
            }
            if (!$hasAllTags) continue;
        }

        $result[] = $row;
    }

    echo json_encode(['ok' => true, 'data' => $result]);
    exit;
}

// -------------------------------------------------------------
// POST: 프롬프트 업로드/생성/수정/삭제
// -------------------------------------------------------------
if ($method === 'POST') {
    // 권한 체크
    if ($action !== 'delete' && getPwd() !== '114+korea') {
        echo json_encode(['ok' => false, 'error' => '권한이 없습니다.']);
        exit;
    }
    if ($action === 'delete' && getPwd() !== '114+korea' && (!isset($_POST['pwd']) || $_POST['pwd'] !== '114+korea')) {
        // DELETE는 json raw body로 올 수도 있으므로 그냥 헤더만 체킹하거나 별도 처리
        if (getPwd() !== '114+korea') {
            echo json_encode(['ok' => false, 'error' => '권한이 없습니다.']);
            exit;
        }
    }

    if ($action === 'delete' && $id) {
        $stmt = $db->prepare("SELECT imagePath, thumbnailPath FROM prompts WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if ($row) {
            @unlink('../' . $row['imagePath']);
            @unlink('../' . $row['thumbnailPath']);
            $db->prepare("DELETE FROM prompts WHERE id = ?")->execute([$id]);
            echo json_encode(['ok' => true]);
        } else {
            echo json_encode(['ok' => false, 'error' => 'Not found']);
        }
        exit;
    }

    $uploadDir = '../uploads/images/';
    $thumbDir = '../uploads/thumbs/';
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);
    if (!is_dir($thumbDir)) mkdir($thumbDir, 0777, true);

    $data = isset($_POST['data']) ? json_decode($_POST['data'], true) : [];
    
    $imagePath = $data['existingImagePath'] ?? '';
    $thumbnailPath = $data['existingThumbnailPath'] ?? '';

    // 새 이미지 업로드
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
        if (!$ext) $ext = 'jpg';
        $filename = uniqid('img_') . '.' . $ext;
        $dest = $uploadDir . $filename;
        if (move_uploaded_file($_FILES['image']['tmp_name'], $dest)) {
            $imagePath = 'uploads/images/' . $filename;
            if (!empty($data['existingImagePath'])) @unlink('../' . $data['existingImagePath']);
        }
    }

    // 새 썸네일 업로드
    if (isset($_FILES['thumbnail']) && $_FILES['thumbnail']['error'] === UPLOAD_ERR_OK) {
        $filename = uniqid('thumb_') . '.webp';
        $dest = $thumbDir . $filename;
        if (move_uploaded_file($_FILES['thumbnail']['tmp_name'], $dest)) {
            $thumbnailPath = 'uploads/thumbs/' . $filename;
            if (!empty($data['existingThumbnailPath'])) @unlink('../' . $data['existingThumbnailPath']);
        }
    }

    $title = $data['title'] ?? '제목 없음';
    $jsonRaw = $data['jsonRaw'] ?? '';
    $parsed = json_encode($data['parsed'] ?? []);
    $categoryId = $data['categoryId'] ?? 0;
    $subcategoryId = $data['subcategoryId'] ?? 0;
    $tags = json_encode($data['tags'] ?? []);
    $keywords = json_encode($data['keywords'] ?? []);
    $mimeType = $data['mimeType'] ?? '';
    $now = time() * 1000;

    if ($action === 'update' && $id) {
        $stmt = $db->prepare("UPDATE prompts SET 
            title=?, jsonRaw=?, parsed=?, categoryId=?, subcategoryId=?, tags=?, keywords=?, 
            imagePath=?, thumbnailPath=?, mimeType=?, updatedAt=? WHERE id=?");
        $stmt->execute([
            $title, $jsonRaw, $parsed, $categoryId, $subcategoryId, $tags, $keywords,
            $imagePath, $thumbnailPath, $mimeType, $now, $id
        ]);
        echo json_encode(['ok' => true, 'id' => $id]);
    } else {
        $stmt = $db->prepare("INSERT INTO prompts 
            (title, jsonRaw, parsed, categoryId, subcategoryId, tags, keywords, imagePath, thumbnailPath, mimeType, createdAt, updatedAt) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $title, $jsonRaw, $parsed, $categoryId, $subcategoryId, $tags, $keywords,
            $imagePath, $thumbnailPath, $mimeType, $now, $now
        ]);
        echo json_encode(['ok' => true, 'id' => $db->lastInsertId()]);
    }
}
