<?php
require 'config.php';

$db = getDB();
$limit = $_GET['limit'] ?? 20;
$prefix = $_GET['prefix'] ?? '';

$stmt = $db->query("SELECT tags FROM prompts");
$rows = $stmt->fetchAll();

$freq = [];
foreach ($rows as $row) {
    $tags = json_decode($row['tags'], true) ?: [];
    foreach ($tags as $tag) {
        if (!isset($freq[$tag])) $freq[$tag] = 0;
        $freq[$tag]++;
    }
}

// prefix 필터링
if ($prefix) {
    $lower = mb_strtolower($prefix);
    $filtered = [];
    foreach ($freq as $tag => $count) {
        if (str_starts_with(mb_strtolower($tag), $lower)) {
            $filtered[$tag] = $count;
        }
    }
    $freq = $filtered;
}

arsort($freq);
$result = [];
$count = 0;
foreach ($freq as $tag => $c) {
    $result[] = ['tag' => $tag, 'count' => $c];
    $count++;
    if ($count >= $limit) break;
}

if ($prefix) {
    $suggestions = array_column($result, 'tag');
    echo json_encode(['ok' => true, 'data' => $suggestions]);
} else {
    echo json_encode(['ok' => true, 'data' => $result]);
}
