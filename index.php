<?php
$tracksData = file_exists('tracks.json') 
    ? json_decode(file_get_contents('tracks.json'), true) 
    : ['folders' => []];

$folders = $tracksData['folders'] ?? [];

$cssVer = file_exists('style.css') ? filemtime('style.css') : time();
$jsVer  = file_exists('script.js') ? filemtime('script.js') : time();
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <title>ZephyrOS</title>
    <link rel="icon" type="image/x-icon" href="assets/icon.ico">
    <link rel="stylesheet" href="style.css?v=<?= $cssVer ?>">
</head>
<body>

<!-- ==================== ЭКРАН ЗАГРУЗКИ ==================== -->
<div class="boot-screen" id="bootScreen">
    <div class="boot-content">
        <div class="boot-logo">
            <div class="boot-windows">Chikagisoft<sup>®</sup></div>
            <div class="boot-xp">Zephyr<sup>OS</sup></div>
        </div>
        <div class="boot-bar">
            <div class="boot-bar-blocks"><span></span><span></span><span></span></div>
        </div>
        <div class="boot-text">Загрузка ZephyrOS...</div>
    </div>
    <div class="boot-footer"><div class="boot-brand">Zephyr Edition</div></div>
</div>

<!-- ==================== ЭКРАН ВЫКЛЮЧЕНИЯ ==================== -->
<div class="shutdown-screen" id="shutdownScreen">
    <div class="shutdown-content">
        <div class="shutdown-logo">
            <div class="boot-windows">Chicagisoft<sup>®</sup></div>
            <div class="boot-xp">ZephyrOS<sup>XP</sup></div>
        </div>
        <div class="shutdown-text">Завершение работы ZephyrOS...</div>
        <div class="shutdown-bar"><div class="shutdown-bar-fill"></div></div>
    </div>
</div>

<!-- ==================== РАБОЧИЙ СТОЛ ==================== -->
<div class="desktop" id="desktop" style="display:none;">

    <!-- Иконки -->
    <div class="desktop-icons">
        <div class="desktop-icon" data-app="player"><div class="icon-img">🎵</div><div class="icon-label">Zephyr Player</div></div>
        <div class="desktop-icon" data-app="notepad"><div class="icon-img">📝</div><div class="icon-label">Блокнот</div></div>
        <div class="desktop-icon" data-app="snake"><div class="icon-img">🐍</div><div class="icon-label">Змейка</div></div>
        <div class="desktop-icon" data-app="minesweeper"><div class="icon-img">💣</div><div class="icon-label">Сапёр</div></div>
        <div class="desktop-icon" data-app="paint"><div class="icon-img">🎨</div><div class="icon-label">Paint</div></div>
        <div class="desktop-icon" data-app="cmd"><div class="icon-img">💻</div><div class="icon-label">CMD</div></div>
        <div class="desktop-icon" data-app="doom"><div class="icon-img">🎮</div><div class="icon-label">ZDOOM</div></div>
    </div>

    <!-- ПЛЕЕР -->
    <div class="window player-window" id="playerWindow" style="display:none;">
        <div class="title-bar" id="playerTitleBar">
            <div class="title-left"><span class="title-icon">🎵</span><span class="title-text">Zephyr — Winamp XP</span></div>
            <div class="title-buttons">
                <button class="tb-btn" data-action="minimize" data-window="player">_</button>
                <button class="tb-btn" data-action="maximize" data-window="player">□</button>
                <button class="tb-btn tb-close" data-action="close" data-window="player">✕</button>
            </div>
        </div>
        <div class="window-body">
            <div class="winamp-frame">
                <div class="display">
                    <div class="track-info">
                        <div class="track-name" id="trackName">Zephyr Player v1.0</div>
                        <div class="track-folder" id="trackFolder">выбери трек</div>
                    </div>
                    <div class="visualizer" id="visualizer"></div>
                    <div class="time-display">
                        <span id="currentTime">00:00</span><span class="time-sep">/</span><span id="totalTime">00:00</span>
                    </div>
                </div>
                <div class="seek-bar" id="seekBar"><div class="seek-fill" id="seekFill"></div></div>
                <div class="controls">
                    <button class="ctrl-btn" id="prevBtn">⏮</button>
                    <button class="ctrl-btn ctrl-play" id="playBtn">▶</button>
                    <button class="ctrl-btn" id="pauseBtn">⏸</button>
                    <button class="ctrl-btn" id="stopBtn">⏹</button>
                    <button class="ctrl-btn" id="nextBtn">⏭</button>
                </div>
                <div class="volume-row">
                    <span class="vol-label">VOL</span>
                    <input type="range" id="volumeSlider" min="0" max="1" step="0.01" value="0.8">
                    <span class="vol-value" id="volValue">80</span>
                </div>
                <div class="playlist">
                    <div class="playlist-header"><span>📁 ПРОЕКТЫ ZEPHYR</span></div>
                    <div class="playlist-body" id="playlistBody">
                        <?php foreach ($folders as $folder): ?>
                            <div class="folder-item" data-folder="<?= htmlspecialchars($folder['name']) ?>">
                                <span class="folder-icon">📁</span>
                                <span class="folder-name"><?= htmlspecialchars($folder['title']) ?></span>
                                <span class="folder-count">(<?= count($folder['tracks']) ?>)</span>
                            </div>
                            <div class="folder-tracks" data-folder-tracks="<?= htmlspecialchars($folder['name']) ?>" style="display:none;">
                                <?php foreach ($folder['tracks'] as $i => $track): ?>
                                    <div class="track-item" data-src="<?= htmlspecialchars($track['file']) ?>" data-name="<?= htmlspecialchars($track['title']) ?>" data-folder="<?= htmlspecialchars($folder['title']) ?>">
                                        <span class="track-num"><?= $i + 1 ?>.</span>
                                        <span class="track-title"><?= htmlspecialchars($track['title']) ?></span>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        <?php endforeach; ?>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- БЛОКНОТ -->
    <div class="window notepad-window" id="notepadWindow" style="display:none;">
        <div class="title-bar" id="notepadTitleBar">
            <div class="title-left"><span class="title-icon">📝</span><span class="title-text">Контакты Zephyr.txt — Блокнот</span></div>
            <div class="title-buttons">
                <button class="tb-btn" data-action="minimize" data-window="notepad">_</button>
                <button class="tb-btn" data-action="maximize" data-window="notepad">□</button>
                <button class="tb-btn tb-close" data-action="close" data-window="notepad">✕</button>
            </div>
        </div>
        <div class="notepad-menu"><span>Файл</span><span>Правка</span><span>Формат</span><span>Вид</span><span>Справка</span></div>
        <div class="notepad-body">
<textarea class="notepad-text" readonly>╔══════════════════════════════════════╗
║        ZEPHYR — КОНТАКТЫ             ║
╚══════════════════════════════════════╝

Привет, Я Зепхир — музыкант и продюсер.
Мои проекты: Mindache, zepq3, GET THE CLOWN,
Фрагменты моего "Я", Бауманский Лофт

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

  📱 Telegram:  @ibanez2282
  💬 Discord:   @zephyrbass

        ♫  Спасибо, что зашёл!  ♫</textarea>
        </div>
        <div class="notepad-status"><span>Готово</span><span class="notepad-status-right">UTF-8</span></div>
    </div>

    <!-- ЗМЕЙКА -->
    <div class="window snake-window" id="snakeWindow" style="display:none;">
        <div class="title-bar" id="snakeTitleBar">
            <div class="title-left"><span class="title-icon">🐍</span><span class="title-text">Змейка</span></div>
            <div class="title-buttons">
                <button class="tb-btn" data-action="minimize" data-window="snake">_</button>
                <button class="tb-btn" data-action="maximize" data-window="snake">□</button>
                <button class="tb-btn tb-close" data-action="close" data-window="snake">✕</button>
            </div>
        </div>
        <div class="game-menu">
            <span id="snakeRestart">Игра</span><span id="snakePause">Пауза</span>
            <span class="snake-score">Счёт: <b id="snakeScore">0</b></span>
            <span class="snake-best">Рекорд: <b id="snakeBest">0</b></span>
        </div>
        <div class="game-body"><canvas id="snakeCanvas" width="400" height="400"></canvas></div>
        <div class="game-status"><span>Управление: ← ↑ → ↓ или WASD</span></div>
    </div>

    <!-- САПЁР -->
    <div class="window minesweeper-window" id="minesweeperWindow" style="display:none;">
        <div class="title-bar" id="minesweeperTitleBar">
            <div class="title-left"><span class="title-icon">💣</span><span class="title-text">Сапёр</span></div>
            <div class="title-buttons">
                <button class="tb-btn" data-action="minimize" data-window="minesweeper">_</button>
                <button class="tb-btn" data-action="maximize" data-window="minesweeper">□</button>
                <button class="tb-btn tb-close" data-action="close" data-window="minesweeper">✕</button>
            </div>
        </div>
        <div class="game-menu">
            <span id="msRestart">Игра</span>
            <span class="ms-diff">Сложность:
                <select id="msDifficulty">
                    <option value="easy">Новичок (9x9, 10 мин)</option>
                    <option value="medium" selected>Любитель (16x16, 40 мин)</option>
                    <option value="hard">Профи (30x16, 99 мин)</option>
                </select>
            </span>
        </div>
        <div class="ms-info">
            <div class="ms-counter">💣 <span id="msMinesLeft">40</span></div>
            <div class="ms-smiley" id="msSmiley">🙂</div>
            <div class="ms-counter">⏱ <span id="msTime">000</span></div>
        </div>
        <div class="ms-board" id="msBoard"></div>
    </div>

    <!-- PAINT -->
    <div class="window paint-window" id="paintWindow" style="display:none;">
        <div class="title-bar" id="paintTitleBar">
            <div class="title-left"><span class="title-icon">🎨</span><span class="title-text">untitled - Paint</span></div>
            <div class="title-buttons">
                <button class="tb-btn" data-action="minimize" data-window="paint">_</button>
                <button class="tb-btn" data-action="maximize" data-window="paint">□</button>
                <button class="tb-btn tb-close" data-action="close" data-window="paint">✕</button>
            </div>
        </div>
        <div class="notepad-menu"><span>Файл</span><span>Правка</span><span>Вид</span><span>Рисунок</span><span>Палитра</span><span>Справка</span></div>
        <div class="paint-toolbar">
            <div class="paint-tools">
                <button class="paint-tool active" data-tool="pencil">✏️</button>
                <button class="paint-tool" data-tool="brush">🖌️</button>
                <button class="paint-tool" data-tool="eraser">🧽</button>
                <button class="paint-tool" data-tool="line">📏</button>
                <button class="paint-tool" data-tool="rect">▭</button>
                <button class="paint-tool" data-tool="circle">◯</button>
                <button class="paint-tool" data-tool="fill">🪣</button>
            </div>
            <div class="paint-sizes">Размер: <input type="range" id="paintSize" min="1" max="40" value="3"> <span id="paintSizeVal">3</span></div>
            <div class="paint-actions">
                <button class="paint-btn" id="paintClear">Очистить</button>
                <button class="paint-btn" id="paintSave">💾 Сохранить</button>
            </div>
        </div>
        <div class="paint-palette" id="paintPalette"></div>
        <div class="paint-body"><canvas id="paintCanvas" width="600" height="380"></canvas></div>
        <div class="notepad-status"><span id="paintStatus">Готово</span><span class="notepad-status-right">Цвет: <span id="paintColorLabel" style="display:inline-block;width:12px;height:12px;background:#000;border:1px solid #888;vertical-align:middle;"></span></span></div>
    </div>

    <!-- CMD -->
    <div class="window cmd-window" id="cmdWindow" style="display:none;">
        <div class="title-bar" id="cmdTitleBar">
            <div class="title-left"><span class="title-icon">💻</span><span class="title-text">C:\ZephyrOS&gt; — Командная строка</span></div>
            <div class="title-buttons">
                <button class="tb-btn" data-action="minimize" data-window="cmd">_</button>
                <button class="tb-btn" data-action="maximize" data-window="cmd">□</button>
                <button class="tb-btn tb-close" data-action="close" data-window="cmd">✕</button>
            </div>
        </div>
        <div class="cmd-body" id="cmdBody">
            <div class="cmd-output" id="cmdOutput"></div>
            <div class="cmd-input-line">
                <span class="cmd-prompt">C:\ZephyrOS&gt;</span>
                <input type="text" class="cmd-input" id="cmdInput" autocomplete="off" spellcheck="false">
            </div>
        </div>
    </div>

    <!-- DOOM -->
    <div class="window doom-window" id="doomWindow" style="display:none;">
        <div class="title-bar" id="doomTitleBar">
            <div class="title-left"><span class="title-icon">🎮</span><span class="title-text">ZDOOM — E1M1: Zephyr Base</span></div>
            <div class="title-buttons">
                <button class="tb-btn" data-action="minimize" data-window="doom">_</button>
                <button class="tb-btn" data-action="maximize" data-window="doom">□</button>
                <button class="tb-btn tb-close" data-action="close" data-window="doom">✕</button>
            </div>
        </div>
        <div class="doom-container">
            <canvas id="doomCanvas" width="640" height="400"></canvas>
            <div class="doom-hud">
                <div class="doom-hud-left">
                    <div class="doom-stat"><span class="doom-label">AMMO</span><span class="doom-value" id="doomAmmo">50</span></div>
                    <div class="doom-stat"><span class="doom-label">HEALTH</span><span class="doom-value" id="doomHealth">100</span></div>
                </div>
                <div class="doom-face" id="doomFace">😠</div>
                <div class="doom-hud-right">
                    <div class="doom-stat"><span class="doom-label">KILLS</span><span class="doom-value" id="doomKills">0</span></div>
                    <div class="doom-stat"><span class="doom-label">ENEMIES</span><span class="doom-value" id="doomEnemies">0</span></div>
                </div>
            </div>
            <div class="doom-overlay" id="doomOverlay">
                <div class="doom-overlay-content">
                    <div class="doom-overlay-title">ZDOOM</div>
                    <div class="doom-overlay-sub">E1M1: Zephyr Base</div>
                    <button class="doom-btn" id="doomStartBtn">▶ НАЧАТЬ</button>
                    <button class="doom-btn" id="doomBossBtn" style="margin-top:10px; background: linear-gradient(180deg, #8a0a0a, #4a0505); border-color: #ff0000;">👹 ТЕСТ БОССА</button>
                    <div class="doom-controls">
                        <div>W A S D — движение</div>
                        <div>МЫШЬ — поворот</div>
                        <div>ЛКМ — выстрел</div>
                        <div>ESC — пауза</div>
                    </div>
                </div>
            </div>
            <div class="doom-message" id="doomMessage"></div>
        </div>
    </div>

    <!-- ТАСКБАР -->
    <div class="taskbar">
        <button class="start-btn" id="startBtn"><span class="start-flag">🪟</span> Пуск</button>
        <div class="taskbar-tasks" id="taskbarTasks"></div>
        <div class="taskbar-tray">
            <span class="tray-icon">🔊</span>
            <span class="tray-icon">🌐</span>
            <div class="tray-clock" id="trayClock">00:00</div>
        </div>
    </div>

    <!-- СЧЁТЧИК ПОСЕТИТЕЛЕЙ -->
    <div class="visitor-counter" id="visitorCounter">
        <div class="vc-row">
            <span class="vc-label">Вы посетитель</span>
            <span class="vc-num" id="vcTotal">...</span>
        </div>
        <div class="vc-row vc-small">
            <span class="vc-label">сегодня:</span>
            <span class="vc-num-today" id="vcToday">...</span>
        </div>
    </div>

    <!-- МЕНЮ ПУСК -->
    <div class="start-menu" id="startMenu" style="display:none;">
        <div class="start-header"><div class="start-avatar">Z</div><div class="start-username">Zephyr</div></div>
        <div class="start-body">
            <div class="start-left">
                <div class="start-item" data-app="player"><span>🎵</span> Zephyr Player</div>
                <div class="start-item" data-app="notepad"><span>📝</span> Блокнот</div>
                <div class="start-sep"></div>
                <div class="start-item" data-app="snake"><span>🐍</span> Змейка</div>
                <div class="start-item" data-app="minesweeper"><span>💣</span> Сапёр</div>
                <div class="start-item" data-app="paint"><span>🎨</span> Paint</div>
                <div class="start-sep"></div>
                <div class="start-item" data-app="cmd"><span>💻</span> Командная строка</div>
                <div class="start-item" data-app="doom"><span>🎮</span> ZDOOM</div>
            </div>
            <div class="start-right">
                <div class="start-item-r" data-app="player">🎵 Мои треки</div>
                <div class="start-item-r" data-app="notepad">📄 Контакты</div>
                <div class="start-item-r" data-app="guestbook">📖 Гостевая</div>
            </div>
        </div>
        <div class="start-footer">
            <div class="start-item-footer" id="startShutdown">⏻ Выключить компьютер</div>
        </div>
    </div>

    <!-- ГОСТЕВАЯ КНИГА -->
    <div class="guestbook-panel" id="guestbookPanel">
        <div class="guestbook-header" id="guestbookToggle">
            <span>📖 ГОСТЕВАЯ КНИГА</span>
            <span class="gb-toggle-arrow" id="gbArrow">▼</span>
        </div>
        <div class="guestbook-body" id="guestbookBody">
            <div class="gb-form">
                <input type="text" id="gbName" placeholder="Твоё имя" maxlength="30">
                <textarea id="gbMessage" placeholder="Сообщение Zephyr'у..." maxlength="500"></textarea>
                <button id="gbSubmit">📨 Отправить</button>
                <div class="gb-status" id="gbStatus"></div>
            </div>
            <div class="gb-divider">— сообщения —</div>
            <div class="gb-messages" id="gbMessages"><div class="gb-loading">Загрузка...</div></div>
        </div>
    </div>

</div>

<audio id="audioPlayer"></audio>
<audio id="sfxStartup" src="assets/startup.mp3" preload="auto"></audio>
<audio id="sfxClick" src="assets/click.mp3" preload="auto"></audio>
<audio id="sfxOpen" src="assets/open.mp3" preload="auto"></audio>
<audio id="sfxClose" src="assets/close.mp3" preload="auto"></audio>
<audio id="sfxError" src="assets/error.mp3" preload="auto"></audio>

<!-- Звуки DOOM -->
<audio id="doomMusic1" src="assets/doom-music-1.mp3" preload="auto" loop></audio>
<audio id="doomMusic2" src="assets/doom-music-2.mp3" preload="auto" loop></audio>
<audio id="doomMusic3" src="assets/doom-music-3.mp3" preload="auto" loop></audio>
<audio id="doomMusic4" src="assets/doom-music-4.mp3" preload="auto" loop></audio>
<audio id="doomMusic5" src="assets/doom-music-5.mp3" preload="auto" loop></audio>
<audio id="doomShootSfx" src="assets/doom-shoot.mp3" preload="auto"></audio>
<audio id="doomHitSfx" src="assets/doom-hit.mp3" preload="auto"></audio>
<audio id="doomKillSfx" src="assets/doom-kill.mp3" preload="auto"></audio>
<audio id="doomPainSfx" src="assets/doom-pain.mp3" preload="auto"></audio>
<audio id="doomDeathSfx" src="assets/doom-death.mp3" preload="auto"></audio>

<script src="script.js?v=<?= $jsVer ?>"></script>
</body>
</html>