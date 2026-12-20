<?php
error_reporting(0);
ini_set('display_errors', 0);
header('Content-Type: application/json; charset=utf-8');

$file = __DIR__ . '/counter.json';

// Загружаем данные счётчика
$data = ['total' => 0, 'today' => 0, 'date' => date('Y-m-d'), 'ips_today' => []];
if (file_exists($file)) {
    $raw = file_get_contents($file);
    if ($raw !== false && trim($raw) !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            $data = array_merge($data, $decoded);
        }
    }
}

// Сброс "сегодня" если наступил новый день
$today = date('Y-m-d');
if (($data['date'] ?? '') !== $today) {
    $data['today'] = 0;
    $data['date'] = $today;
    $data['ips_today'] = [];
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

// Считаем только уникальных сегодня
if (!in_array($ip, $data['ips_today'] ?? [])) {
    $data['today']++;
    $data['ips_today'][] = $ip;

    // Ограничим список IP 1000 записями
    if (count($data['ips_today']) > 1000) {
        $data['ips_today'] = array_slice($data['ips_today'], -1000);
    }
}

$data['total']++;

// Сохраняем
@file_put_contents($file, json_encode($data, JSON_UNESCAPED_UNICODE), LOCK_EX);

echo json_encode([
    'ok' => true,
    'total' => $data['total'],
    'today' => $data['today']
], JSON_UNESCAPED_UNICODE);