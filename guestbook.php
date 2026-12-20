<?php
date_default_timezone_set('Europe/Moscow');
header('Content-Type: application/json; charset=utf-8');

$file = 'guestbook.json';

// Загружаем существующие сообщения
$messages = file_exists($file) 
    ? json_decode(file_get_contents($file), true) 
    : [];

if (!is_array($messages)) $messages = [];

// ==== GET: получить сообщения ====
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Последние 30 сообщений, свежие сверху
    $recent = array_slice(array_reverse($messages), 0, 30);
    echo json_encode(['ok' => true, 'messages' => $recent], JSON_UNESCAPED_UNICODE);
    exit;
}

// ==== POST: добавить сообщение ====
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['name'] ?? '');
    $message = trim($_POST['message'] ?? '');

    // Валидация
    if ($name === '' || $message === '') {
        echo json_encode(['ok' => false, 'error' => 'Заполни имя и сообщение'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if (mb_strlen($name) > 30 || mb_strlen($message) > 500) {
        echo json_encode(['ok' => false, 'error' => 'Слишком длинно'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Простая защита от спама: не более 1 сообщения в 15 секунд с одного IP
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $now = time();
    foreach (array_reverse($messages) as $m) {
        if (($m['ip'] ?? '') === $ip && ($now - ($m['ts'] ?? 0)) < 15) {
            echo json_encode(['ok' => false, 'error' => 'Слишком часто! Подожди 15 секунд'], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }

    // HTML-escape чтобы не сломали страницу
    $newMsg = [
        'name'    => htmlspecialchars($name, ENT_QUOTES, 'UTF-8'),
        'message' => htmlspecialchars($message, ENT_QUOTES, 'UTF-8'),
        'ts'      => $now,
        'date'    => date('d.m.Y H:i'),
        'ip'      => $ip
    ];

    $messages[] = $newMsg;

    // Ограничим хранилище 500 сообщениями
    if (count($messages) > 500) {
        $messages = array_slice($messages, -500);
    }

    file_put_contents($file, json_encode($messages, JSON_UNESCAPED_UNICODE), LOCK_EX);

    echo json_encode(['ok' => true, 'message' => $newMsg], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode(['ok' => false, 'error' => 'Неизвестный метод'], JSON_UNESCAPED_UNICODE);