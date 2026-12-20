(function() {
    'use strict';

    // ==================== ЗВУКИ ====================
    const sfx = {
        startup: document.getElementById('sfxStartup'),
        click:   document.getElementById('sfxClick'),
        open:    document.getElementById('sfxOpen'),
        close:   document.getElementById('sfxClose'),
        error:   document.getElementById('sfxError')
    };

    function playSfx(name) {
        const el = sfx[name];
        if (!el) return;
        try {
            el.currentTime = 0;
            el.volume = 0.6;
            el.play().catch(() => {});
        } catch (e) {}
    }

    // ==================== ЗВУКИ DOOM ====================
    const doomMusicTracks = [
        document.getElementById('doomMusic1'),
        document.getElementById('doomMusic2'),
        document.getElementById('doomMusic3'),
        document.getElementById('doomMusic4'),
        document.getElementById('doomMusic5')
    ];

    const doomSfx = {
        shoot: document.getElementById('doomShootSfx'),
        hit:   document.getElementById('doomHitSfx'),
        kill:  document.getElementById('doomKillSfx'),
        pain:  document.getElementById('doomPainSfx'),
        death: document.getElementById('doomDeathSfx')
    };

    function playDoomSfx(name, volume) {
        const el = doomSfx[name];
        if (!el) return;
        try {
            el.currentTime = 0;
            el.volume = volume !== undefined ? volume : 0.6;
            el.play().catch(() => {});
        } catch (e) {}
    }

    let currentDoomMusicIndex = -1;

    function startDoomMusic(levelIndex) {
        stopDoomMusic();
        const idx = Math.min(levelIndex, doomMusicTracks.length - 1);
        const m = doomMusicTracks[idx];
        if (!m) return;
        try {
            m.volume = 0.35;
            m.currentTime = 0;
            m.play().catch(() => {});
            currentDoomMusicIndex = idx;
        } catch (e) {}
    }

    function stopDoomMusic() {
        doomMusicTracks.forEach(m => {
            if (!m) return;
            try { m.pause(); m.currentTime = 0; } catch (e) {}
        });
        currentDoomMusicIndex = -1;
    }

    function pauseDoomMusic() {
        if (currentDoomMusicIndex < 0) return;
        const m = doomMusicTracks[currentDoomMusicIndex];
        if (!m) return;
        try { m.pause(); } catch (e) {}
    }

    function resumeDoomMusic() {
        if (currentDoomMusicIndex < 0) return;
        const m = doomMusicTracks[currentDoomMusicIndex];
        if (!m) return;
        try { m.play().catch(() => {}); } catch (e) {}
    }

    // ==================== BSOD ====================
    document.addEventListener('keydown', function(e) {
        if (e.key === '6' || e.key === '7') {
            playSfx('error');
            setTimeout(function() {
                window.location.href = 'bsod.html';
            }, 400);
        }
    });

    // ==================== ЭКРАН ЗАГРУЗКИ ====================
    const bootScreen = document.getElementById('bootScreen');
    const desktop = document.getElementById('desktop');

    setTimeout(() => {
        bootScreen.style.transition = 'opacity 0.5s';
        bootScreen.style.opacity = '0';
        setTimeout(() => {
            bootScreen.style.display = 'none';
            desktop.style.display = 'block';
            initDesktop();
            playSfx('startup');
        }, 500);
    }, 2800);

    // ==================== ЭЛЕМЕНТЫ ПЛЕЕРА ====================
    const audio        = document.getElementById('audioPlayer');
    const playBtn      = document.getElementById('playBtn');
    const pauseBtn     = document.getElementById('pauseBtn');
    const stopBtn      = document.getElementById('stopBtn');
    const prevBtn      = document.getElementById('prevBtn');
    const nextBtn      = document.getElementById('nextBtn');
    const seekBar      = document.getElementById('seekBar');
    const seekFill     = document.getElementById('seekFill');
    const trackName    = document.getElementById('trackName');
    const trackFolder  = document.getElementById('trackFolder');
    const currentTime  = document.getElementById('currentTime');
    const totalTime    = document.getElementById('totalTime');
    const volumeSlider = document.getElementById('volumeSlider');
    const volValue     = document.getElementById('volValue');
    const visualizer   = document.getElementById('visualizer');

    const windows = {
        player:      document.getElementById('playerWindow'),
        notepad:     document.getElementById('notepadWindow'),
        snake:       document.getElementById('snakeWindow'),
        minesweeper: document.getElementById('minesweeperWindow'),
        paint:       document.getElementById('paintWindow'),
        cmd:         document.getElementById('cmdWindow'),
        doom:        document.getElementById('doomWindow')
    };

    const windowTitles = {
        player: 'Zephyr Player', notepad: 'Блокнот', snake: 'Змейка',
        minesweeper: 'Сапёр', paint: 'Paint', cmd: 'Командная строка', doom: 'ZDOOM'
    };
    const windowIcons = {
        player: '🎵', notepad: '📝', snake: '🐍',
        minesweeper: '💣', paint: '🎨', cmd: '💻', doom: '🎮'
    };

    // ==================== ВИЗУАЛИЗАТОР ====================
    let audioCtx = null, analyser = null, sourceNode = null, vizData = null;
    let audioSourceCreated = false;
    const BAR_COUNT = 24;
    const bars = [];
    for (let i = 0; i < BAR_COUNT; i++) {
        const bar = document.createElement('div');
        bar.className = 'bar';
        visualizer.appendChild(bar);
        bars.push(bar);
    }

    function initAudioContext() {
        if (audioCtx) return;
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 128;
            vizData = new Uint8Array(analyser.frequencyBinCount);
            analyser.connect(audioCtx.destination);
        } catch (e) {}
    }

    function connectAudioSource() {
        if (audioSourceCreated || !audioCtx) return;
        try {
            sourceNode = audioCtx.createMediaElementSource(audio);
            sourceNode.connect(analyser);
            audioSourceCreated = true;
        } catch (e) {}
    }

    function unlockAudio() {
        initAudioContext();
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().then(connectAudioSource);
        } else {
            connectAudioSource();
        }
    }
    document.addEventListener('click', unlockAudio, { once: true });
    document.addEventListener('keydown', unlockAudio, { once: true });

    function animateVisualizer() {
        if (analyser && vizData && !audio.paused) {
            analyser.getByteFrequencyData(vizData);
            const step = Math.floor(vizData.length / BAR_COUNT);
            for (let i = 0; i < BAR_COUNT; i++) {
                let sum = 0;
                for (let j = 0; j < step; j++) sum += vizData[i * step + j];
                const avg = sum / step;
                bars[i].style.height = Math.max(2, (avg / 255) * 100) + '%';
            }
        } else {
            bars.forEach(b => {
                const h = parseFloat(b.style.height) || 2;
                b.style.height = Math.max(2, h * 0.85) + '%';
            });
        }
        requestAnimationFrame(animateVisualizer);
    }
    animateVisualizer();

    // ==================== ПЛЕЙЛИСТ ====================
    let playlist = [], currentIndex = -1;

    function buildPlaylist() {
        playlist = [];
        document.querySelectorAll('.track-item').forEach(el => {
            playlist.push({
                src: el.dataset.src, name: el.dataset.name,
                folder: el.dataset.folder, el: el
            });
        });
    }
    buildPlaylist();

    document.querySelectorAll('.folder-item').forEach(folder => {
        folder.addEventListener('click', () => {
            const name = folder.dataset.folder;
            const tracks = document.querySelector(`[data-folder-tracks="${name}"]`);
            if (!tracks) return;
            const isHidden = tracks.style.display === 'none';
            tracks.style.display = isHidden ? 'block' : 'none';
            folder.querySelector('.folder-icon').textContent = isHidden ? '📂' : '📁';
        });
    });

    document.querySelectorAll('.track-item').forEach(item => {
        item.addEventListener('click', () => {
            const idx = playlist.findIndex(t => t.el === item);
            if (idx !== -1) playTrack(idx);
        });
    });

    function playTrack(index) {
        if (index < 0 || index >= playlist.length) return;
        currentIndex = index;
        const track = playlist[index];

        trackName.textContent = track.name;
        trackFolder.textContent = track.folder;
        document.title = '▶ ' + track.name + ' — Zephyr';

        document.querySelectorAll('.track-item.active').forEach(el => el.classList.remove('active'));
        track.el.classList.add('active');

        unlockAudio();
        audio.src = track.src;
        audio.load();

        const p = audio.play();
        if (p !== undefined) {
            p.catch(err => {
                if (err.name === 'AbortError') return;
                trackName.textContent = '⚠ ' + track.name;
            });
        }
    }

    playBtn.addEventListener('click', () => {
        if (audio.src) {
            unlockAudio();
            audio.play().catch(() => {});
        } else if (playlist.length > 0) playTrack(0);
    });
    pauseBtn.addEventListener('click', () => audio.pause());
    stopBtn.addEventListener('click', () => {
        audio.pause(); audio.currentTime = 0;
        seekFill.style.width = '0%'; currentTime.textContent = '00:00';
    });
    prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) playTrack(currentIndex - 1);
        else if (playlist.length > 0) playTrack(playlist.length - 1);
    });
    nextBtn.addEventListener('click', () => {
        if (currentIndex < playlist.length - 1) playTrack(currentIndex + 1);
        else if (playlist.length > 0) playTrack(0);
    });

    function formatTime(sec) {
        if (!isFinite(sec)) return '00:00';
        const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
        return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }
    audio.addEventListener('timeupdate', () => {
        currentTime.textContent = formatTime(audio.currentTime);
        if (audio.duration) seekFill.style.width = (audio.currentTime / audio.duration * 100) + '%';
    });
    audio.addEventListener('loadedmetadata', () => totalTime.textContent = formatTime(audio.duration));
    audio.addEventListener('ended', () => {
        if (currentIndex < playlist.length - 1) playTrack(currentIndex + 1);
    });
    seekBar.addEventListener('click', (e) => {
        if (!audio.duration) return;
        const rect = seekBar.getBoundingClientRect();
        audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
    });
    volumeSlider.addEventListener('input', () => {
        audio.volume = parseFloat(volumeSlider.value);
        volValue.textContent = Math.round(audio.volume * 100);
    });
    audio.volume = 0.8;

    // ==================== СИСТЕМА ОКОН ====================
    function openWindow(name) {
        const win = windows[name];
        if (!win) return;
        const wasHidden = win.style.display === 'none';
        win.style.display = 'block';
        bringToFront(win);
        updateTaskbar();
        if (wasHidden) playSfx('open');
    }

    function closeWindow(name) {
        const win = windows[name];
        if (!win) return;
        win.style.display = 'none';
        playSfx('close');
        updateTaskbar();
        if (name === 'doom') {
            doomState.running = false;
            doomState.paused = false;
            doomState.keys = {};
            doomState.projectiles = [];
            stopDoomMusic();
        }
    }

    function bringToFront(win) {
        const all = document.querySelectorAll('.window');
        let maxZ = 10;
        all.forEach(w => {
            const z = parseInt(w.style.zIndex) || 10;
            if (z > maxZ) maxZ = z;
        });
        win.style.zIndex = maxZ + 1;
        updateTaskbar();
    }

    // ==================== ПАНЕЛЬ ЗАДАЧ ====================
    const taskbarTasks = document.getElementById('taskbarTasks');

    function updateTaskbar() {
        if (!taskbarTasks) return;
        taskbarTasks.innerHTML = '';
        const openWins = [];
        let topZ = 0, topName = null;

        Object.entries(windows).forEach(([name, win]) => {
            if (win && win.style.display !== 'none') {
                openWins.push(name);
                const z = parseInt(win.style.zIndex) || 10;
                if (z > topZ) { topZ = z; topName = name; }
            }
        });

        openWins.forEach(name => {
            const btn = document.createElement('div');
            btn.className = 'taskbar-task' + (name === topName ? ' active' : '');
            btn.innerHTML = `<span>${windowIcons[name]}</span><span>${windowTitles[name]}</span>`;
            btn.addEventListener('click', () => {
                const win = windows[name];
                if (win.style.zIndex == topZ) closeWindow(name);
                else { bringToFront(win); playSfx('click'); }
            });
            taskbarTasks.appendChild(btn);
        });
    }

    // ==================== ПЕРЕТАСКИВАНИЕ ====================
    function makeDraggable(win) {
        const titleBar = win.querySelector('.title-bar');
        if (!titleBar) return;
        let dragging = false, dragX = 0, dragY = 0;

        titleBar.addEventListener('mousedown', (e) => {
            if (e.target.closest('.tb-btn')) return;
            dragging = true;
            const rect = win.getBoundingClientRect();
            dragX = e.clientX - rect.left;
            dragY = e.clientY - rect.top;
            bringToFront(win);
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            let x = e.clientX - dragX;
            let y = e.clientY - dragY;
            x = Math.max(0, Math.min(window.innerWidth - win.offsetWidth, x));
            y = Math.max(0, Math.min(window.innerHeight - win.offsetHeight - 30, y));
            win.style.left = x + 'px';
            win.style.top = y + 'px';
            win.style.right = 'auto';
        });

        document.addEventListener('mouseup', () => dragging = false);
    }

    // ==================== КНОПКИ ОКОН ====================
    document.querySelectorAll('.tb-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const action = btn.dataset.action;
            const winName = btn.dataset.window;
            const win = windows[winName];
            if (!win) return;

            if (action === 'close') closeWindow(winName);
            else if (action === 'minimize') {
                playSfx('click');
                win.style.transform = 'scale(0.9)';
                win.style.opacity = '0';
                setTimeout(() => {
                    win.style.display = 'none';
                    win.style.transform = '';
                    win.style.opacity = '';
                    updateTaskbar();
                    if (winName === 'doom') {
                        doomState.running = false;
                        doomState.keys = {};
                        doomState.projectiles = [];
                        stopDoomMusic();
                    }
                }, 200);
            } else if (action === 'maximize') {
                playSfx('click');
                win.classList.toggle('maximized');
            }
        });
    });

    // ==================== ИКОНКИ ====================
    document.querySelectorAll('.desktop-icon').forEach(icon => {
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
        });
        icon.addEventListener('dblclick', () => {
            const app = icon.dataset.app;
            if (windows[app]) openWindow(app);
            else playSfx('error');
        });
    });

    desktop.addEventListener('click', (e) => {
        if (e.target === desktop) {
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
        }
    });

    // ==================== МЕНЮ ПУСК ====================
    const startBtn = document.getElementById('startBtn');
    const startMenu = document.getElementById('startMenu');

    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const visible = startMenu.style.display === 'block';
        startMenu.style.display = visible ? 'none' : 'block';
        playSfx('click');
    });

    document.addEventListener('click', (e) => {
        if (!startMenu.contains(e.target) && e.target !== startBtn) {
            startMenu.style.display = 'none';
        }
    });

    document.querySelectorAll('.start-item, .start-item-r').forEach(item => {
        item.addEventListener('click', () => {
            const app = item.dataset.app;
            if (app === 'guestbook') {
                document.getElementById('guestbookPanel').classList.remove('collapsed');
                document.getElementById('guestbookPanel').scrollIntoView({behavior: 'smooth'});
            } else if (windows[app]) openWindow(app);
            else playSfx('error');
            startMenu.style.display = 'none';
        });
    });

    // ==================== ЧАСЫ ====================
    const trayClock = document.getElementById('trayClock');

    function updateClock() {
        const now = new Date();
        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        trayClock.textContent = h + ':' + m;
        trayClock.title = now.toLocaleDateString('ru-RU', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    }
    updateClock();
    setInterval(updateClock, 1000);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) updateClock();
    });

    trayClock.addEventListener('click', () => {
        playSfx('click');
        alert('📅 ' + new Date().toLocaleString('ru-RU'));
    });

    // ==================== ЗМЕЙКА ====================
    const snakeCanvas = document.getElementById('snakeCanvas');
    const snakeCtx = snakeCanvas.getContext('2d');
    const snakeScoreEl = document.getElementById('snakeScore');
    const snakeBestEl = document.getElementById('snakeBest');

    let snakeState = {
        snake: [{x: 10, y: 10}], dir: {x: 1, y: 0}, nextDir: {x: 1, y: 0},
        food: {x: 15, y: 10}, cell: 20, grid: 20, score: 0,
        best: parseInt(localStorage.getItem('snakeBest') || '0'),
        alive: true, running: false, paused: false, interval: null
    };
    snakeBestEl.textContent = snakeState.best;

    function snakeReset() {
        snakeState.snake = [{x: 10, y: 10}];
        snakeState.dir = {x: 1, y: 0};
        snakeState.nextDir = {x: 1, y: 0};
        snakeState.score = 0;
        snakeState.alive = true;
        snakeState.paused = false;
        snakeScoreEl.textContent = '0';
        spawnFood();
        drawSnake();
    }

    function spawnFood() {
        let f;
        do {
            f = { x: Math.floor(Math.random() * snakeState.grid),
                  y: Math.floor(Math.random() * snakeState.grid) };
        } while (snakeState.snake.some(s => s.x === f.x && s.y === f.y));
        snakeState.food = f;
    }

    function drawSnake() {
        const c = snakeCtx;
        c.fillStyle = '#0a0a0a';
        c.fillRect(0, 0, 400, 400);

        c.strokeStyle = '#001a00';
        c.lineWidth = 1;
        for (let i = 0; i <= snakeState.grid; i++) {
            c.beginPath();
            c.moveTo(i * snakeState.cell, 0);
            c.lineTo(i * snakeState.cell, 400);
            c.moveTo(0, i * snakeState.cell);
            c.lineTo(400, i * snakeState.cell);
            c.stroke();
        }

        c.fillStyle = '#ff3030';
        c.shadowColor = '#ff3030';
        c.shadowBlur = 10;
        c.fillRect(snakeState.food.x * snakeState.cell + 2,
                   snakeState.food.y * snakeState.cell + 2,
                   snakeState.cell - 4, snakeState.cell - 4);
        c.shadowBlur = 0;

        snakeState.snake.forEach((seg, i) => {
            const alpha = 1 - (i / snakeState.snake.length) * 0.6;
            c.fillStyle = i === 0 ? '#00ff00' : `rgba(0,${Math.floor(200 * alpha)},0,1)`;
            c.shadowColor = '#00ff00';
            c.shadowBlur = i === 0 ? 12 : 4;
            c.fillRect(seg.x * snakeState.cell + 1, seg.y * snakeState.cell + 1,
                       snakeState.cell - 2, snakeState.cell - 2);
        });
        c.shadowBlur = 0;

        if (!snakeState.alive) {
            c.fillStyle = 'rgba(0,0,0,0.7)';
            c.fillRect(0, 0, 400, 400);
            c.fillStyle = '#ff0000';
            c.font = 'bold 28px "Courier New"';
            c.textAlign = 'center';
            c.fillText('GAME OVER', 200, 190);
            c.fillStyle = '#00ff00';
            c.font = 'bold 16px "Courier New"';
            c.fillText('Счёт: ' + snakeState.score, 200, 220);
            c.fillText('Нажми ПРОБЕЛ для рестарта', 200, 250);
        }

        if (snakeState.paused && snakeState.alive) {
            c.fillStyle = 'rgba(0,0,0,0.5)';
            c.fillRect(0, 0, 400, 400);
            c.fillStyle = '#00ff00';
            c.font = 'bold 24px "Courier New"';
            c.textAlign = 'center';
            c.fillText('ПАУЗА', 200, 200);
        }
    }

    function snakeTick() {
        if (!snakeState.alive || snakeState.paused) return;
        snakeState.dir = snakeState.nextDir;
        const head = {
            x: snakeState.snake[0].x + snakeState.dir.x,
            y: snakeState.snake[0].y + snakeState.dir.y
        };
        if (head.x < 0 || head.x >= snakeState.grid || head.y < 0 || head.y >= snakeState.grid) {
            gameOverSnake(); return;
        }
        if (snakeState.snake.some(s => s.x === head.x && s.y === head.y)) {
            gameOverSnake(); return;
        }
        snakeState.snake.unshift(head);
        if (head.x === snakeState.food.x && head.y === snakeState.food.y) {
            snakeState.score += 10;
            snakeScoreEl.textContent = snakeState.score;
            if (snakeState.score > snakeState.best) {
                snakeState.best = snakeState.score;
                snakeBestEl.textContent = snakeState.best;
                localStorage.setItem('snakeBest', snakeState.best);
            }
            spawnFood();
            clearInterval(snakeState.interval);
            const speed = Math.max(60, 150 - snakeState.snake.length * 3);
            snakeState.interval = setInterval(snakeTick, speed);
        } else {
            snakeState.snake.pop();
        }
        drawSnake();
    }

    function gameOverSnake() {
        snakeState.alive = false;
        snakeState.running = false;
        clearInterval(snakeState.interval);
        playSfx('error');
        drawSnake();
    }

    function snakeStart() {
        if (snakeState.running) return;
        snakeState.running = true;
        clearInterval(snakeState.interval);
        snakeState.interval = setInterval(snakeTick, 150);
    }

    document.getElementById('snakeRestart').addEventListener('click', () => {
        playSfx('click');
        clearInterval(snakeState.interval);
        snakeState.running = false;
        snakeReset();
        snakeStart();
    });

    document.getElementById('snakePause').addEventListener('click', () => {
        if (!snakeState.alive) return;
        snakeState.paused = !snakeState.paused;
        playSfx('click');
        drawSnake();
    });

    document.addEventListener('keydown', (e) => {
        if (!snakeState.alive) {
            if (e.code === 'Space' && windows.snake.style.display !== 'none') {
                e.preventDefault();
                snakeReset();
                snakeStart();
                return;
            }
        }
        if (windows.snake.style.display === 'none') return;
        const key = e.key.toLowerCase();
        const dirs = {
            'arrowup': {x: 0, y: -1}, 'w': {x: 0, y: -1},
            'arrowdown': {x: 0, y: 1}, 's': {x: 0, y: 1},
            'arrowleft': {x: -1, y: 0}, 'a': {x: -1, y: 0},
            'arrowright': {x: 1, y: 0}, 'd': {x: 1, y: 0}
        };
        const newDir = dirs[key];
        if (newDir) {
            e.preventDefault();
            if (newDir.x === -snakeState.dir.x && newDir.y === -snakeState.dir.y) return;
            snakeState.nextDir = newDir;
            if (!snakeState.running && snakeState.alive) snakeStart();
        }
    });

    drawSnake();

    // ==================== САПЁР ====================
    const msBoard = document.getElementById('msBoard');
    const msMinesLeft = document.getElementById('msMinesLeft');
    const msTimeEl = document.getElementById('msTime');
    const msSmiley = document.getElementById('msSmiley');
    const msDifficulty = document.getElementById('msDifficulty');

    let ms = {
        cols: 16, rows: 16, mines: 40,
        grid: [], revealed: [], flagged: [],
        started: false, over: false, won: false,
        timer: null, seconds: 0, flagsUsed: 0
    };

    function msInit(diff) {
        clearInterval(ms.timer);
        ms.over = false; ms.won = false; ms.started = false;
        ms.seconds = 0; ms.flagsUsed = 0;
        msTimeEl.textContent = '000';
        msSmiley.textContent = '🙂';

        if (diff === 'easy')      { ms.cols = 9;  ms.rows = 9;  ms.mines = 10; }
        else if (diff === 'hard') { ms.cols = 30; ms.rows = 16; ms.mines = 99; }
        else                      { ms.cols = 16; ms.rows = 16; ms.mines = 40; }

        msMinesLeft.textContent = ms.mines;
        ms.grid = Array(ms.rows).fill(0).map(() => Array(ms.cols).fill(0));
        ms.revealed = Array(ms.rows).fill(0).map(() => Array(ms.cols).fill(false));
        ms.flagged = Array(ms.rows).fill(0).map(() => Array(ms.cols).fill(false));
        msBoard.style.gridTemplateColumns = `repeat(${ms.cols}, 20px)`;
        msBoard.innerHTML = '';

        for (let r = 0; r < ms.rows; r++) {
            for (let c = 0; c < ms.cols; c++) {
                const cell = document.createElement('div');
                cell.className = 'ms-cell';
                cell.addEventListener('mousedown', (e) => {
                    if (e.button === 0) msLeftClick(r, c);
                    else if (e.button === 2) msRightClick(r, c);
                });
                cell.addEventListener('contextmenu', (e) => e.preventDefault());
                msBoard.appendChild(cell);
            }
        }
    }

    function msPlaceMines(safeR, safeC) {
        let placed = 0;
        while (placed < ms.mines) {
            const r = Math.floor(Math.random() * ms.rows);
            const c = Math.floor(Math.random() * ms.cols);
            if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
            if (ms.grid[r][c] === -1) continue;
            ms.grid[r][c] = -1;
            placed++;
        }
        for (let r = 0; r < ms.rows; r++) {
            for (let c = 0; c < ms.cols; c++) {
                if (ms.grid[r][c] === -1) continue;
                let count = 0;
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < ms.rows && nc >= 0 && nc < ms.cols && ms.grid[nr][nc] === -1) count++;
                    }
                }
                ms.grid[r][c] = count;
            }
        }
    }

    function msStartTimer() {
        ms.timer = setInterval(() => {
            ms.seconds = Math.min(999, ms.seconds + 1);
            msTimeEl.textContent = String(ms.seconds).padStart(3, '0');
        }, 1000);
    }

    function msLeftClick(r, c) {
        if (ms.over || ms.won || ms.flagged[r][c]) return;
        if (!ms.started) {
            ms.started = true;
            msPlaceMines(r, c);
            msStartTimer();
        }
        msReveal(r, c);
        checkMsWin();
    }

    function msReveal(r, c) {
        if (r < 0 || r >= ms.rows || c < 0 || c >= ms.cols) return;
        if (ms.revealed[r][c] || ms.flagged[r][c]) return;
        ms.revealed[r][c] = true;
        const cell = msBoard.children[r * ms.cols + c];
        cell.classList.add('revealed');
        if (ms.grid[r][c] === -1) {
            cell.classList.add('mine');
            cell.textContent = '💣';
            gameOverMs(false);
            return;
        }
        if (ms.grid[r][c] > 0) {
            cell.textContent = ms.grid[r][c];
            cell.classList.add('ms-c' + ms.grid[r][c]);
        } else {
            for (let dr = -1; dr <= 1; dr++)
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    msReveal(r + dr, c + dc);
                }
        }
    }

    function msRightClick(r, c) {
        if (ms.over || ms.won || ms.revealed[r][c]) return;
        const cell = msBoard.children[r * ms.cols + c];
        if (ms.flagged[r][c]) {
            ms.flagged[r][c] = false;
            ms.flagsUsed--;
            cell.textContent = '';
            cell.classList.remove('flag');
        } else {
            if (ms.flagsUsed >= ms.mines) return;
            ms.flagged[r][c] = true;
            ms.flagsUsed++;
            cell.textContent = '🚩';
            cell.classList.add('flag');
        }
        msMinesLeft.textContent = ms.mines - ms.flagsUsed;
    }

    function checkMsWin() {
        let revealedCount = 0;
        for (let r = 0; r < ms.rows; r++)
            for (let c = 0; c < ms.cols; c++)
                if (ms.revealed[r][c]) revealedCount++;
        if (revealedCount === ms.rows * ms.cols - ms.mines) gameOverMs(true);
    }

    function gameOverMs(won) {
        ms.over = true;
        ms.won = won;
        clearInterval(ms.timer);
        msSmiley.textContent = won ? '😎' : '😵';
        if (won) {
            for (let r = 0; r < ms.rows; r++)
                for (let c = 0; c < ms.cols; c++)
                    if (ms.grid[r][c] === -1 && !ms.flagged[r][c])
                        msBoard.children[r * ms.cols + c].textContent = '🚩';
            msMinesLeft.textContent = '0';
        } else {
            playSfx('error');
            for (let r = 0; r < ms.rows; r++)
                for (let c = 0; c < ms.cols; c++)
                    if (ms.grid[r][c] === -1 && !ms.revealed[r][c]) {
                        const cell = msBoard.children[r * ms.cols + c];
                        cell.classList.add('revealed', 'mine');
                        cell.textContent = '💣';
                    }
        }
    }

    msSmiley.addEventListener('click', () => { playSfx('click'); msInit(msDifficulty.value); });
    document.getElementById('msRestart').addEventListener('click', () => { playSfx('click'); msInit(msDifficulty.value); });
    msDifficulty.addEventListener('change', () => msInit(msDifficulty.value));

    msInit('medium');

    // ==================== PAINT ====================
    const paintCanvas = document.getElementById('paintCanvas');
    const paintCtx = paintCanvas.getContext('2d', { willReadFrequently: true });
    const paintPalette = document.getElementById('paintPalette');
    const paintSize = document.getElementById('paintSize');
    const paintSizeVal = document.getElementById('paintSizeVal');
    const paintStatus = document.getElementById('paintStatus');
    const paintColorLabel = document.getElementById('paintColorLabel');

    let paint = {
        color: '#000000', size: 3, tool: 'pencil',
        drawing: false, startX: 0, startY: 0, snapshot: null
    };

    paintCtx.fillStyle = '#ffffff';
    paintCtx.fillRect(0, 0, paintCanvas.width, paintCanvas.height);

    const paletteColors = [
        '#000000','#808080','#800000','#808000','#008000','#008080','#000080','#800080',
        '#ffffff','#c0c0c0','#ff0000','#ffff00','#00ff00','#00ffff','#0000ff','#ff00ff',
        '#ff8000','#804000','#ff80c0','#80ff80','#80c0ff','#c080ff','#ffc080','#c0ff80'
    ];
    paletteColors.forEach((col) => {
        const el = document.createElement('div');
        el.className = 'paint-color' + (col === '#000000' ? ' active' : '');
        el.style.background = col;
        el.addEventListener('click', () => {
            paint.color = col;
            paintColorLabel.style.background = col;
            document.querySelectorAll('.paint-color').forEach(c => c.classList.remove('active'));
            el.classList.add('active');
        });
        paintPalette.appendChild(el);
    });

    document.querySelectorAll('.paint-tool').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.paint-tool').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            paint.tool = btn.dataset.tool;
        });
    });

    paintSize.addEventListener('input', () => {
        paint.size = parseInt(paintSize.value);
        paintSizeVal.textContent = paint.size;
    });

    document.getElementById('paintClear').addEventListener('click', () => {
        if (confirm('Очистить холст?')) {
            paintCtx.fillStyle = '#ffffff';
            paintCtx.fillRect(0, 0, paintCanvas.width, paintCanvas.height);
            paintStatus.textContent = 'Холст очищен';
        }
    });

    document.getElementById('paintSave').addEventListener('click', () => {
        const a = document.createElement('a');
        a.download = 'zephyr-paint-' + Date.now() + '.png';
        a.href = paintCanvas.toDataURL();
        a.click();
        paintStatus.textContent = 'Сохранено';
        playSfx('click');
    });

    function getPaintPos(e) {
        const rect = paintCanvas.getBoundingClientRect();
        return {
            x: Math.round((e.clientX - rect.left) * paintCanvas.width / rect.width),
            y: Math.round((e.clientY - rect.top) * paintCanvas.height / rect.height)
        };
    }

    paintCanvas.addEventListener('mousedown', (e) => {
        paint.drawing = true;
        const pos = getPaintPos(e);
        paint.startX = pos.x;
        paint.startY = pos.y;

        if (paint.tool === 'fill') {
            floodFill(pos.x, pos.y, paint.color);
            paint.drawing = false;
            return;
        }

        if (['line', 'rect', 'circle'].includes(paint.tool)) {
            paint.snapshot = paintCtx.getImageData(0, 0, paintCanvas.width, paintCanvas.height);
        }

        paintCtx.beginPath();
        paintCtx.moveTo(pos.x, pos.y);
        paintStatus.textContent = 'Рисуем...';
    });

    paintCanvas.addEventListener('mousemove', (e) => {
        if (!paint.drawing) return;
        const pos = getPaintPos(e);

        paintCtx.lineCap = 'round';
        paintCtx.lineJoin = 'round';

        if (paint.tool === 'pencil' || paint.tool === 'brush') {
            paintCtx.strokeStyle = paint.color;
            paintCtx.lineWidth = paint.tool === 'brush' ? paint.size * 2 : paint.size;
            paintCtx.lineTo(pos.x, pos.y);
            paintCtx.stroke();
        } else if (paint.tool === 'eraser') {
            paintCtx.strokeStyle = '#ffffff';
            paintCtx.lineWidth = paint.size * 3;
            paintCtx.lineTo(pos.x, pos.y);
            paintCtx.stroke();
        } else if (paint.snapshot) {
            paintCtx.putImageData(paint.snapshot, 0, 0);
            paintCtx.strokeStyle = paint.color;
            paintCtx.lineWidth = paint.size;
            paintCtx.beginPath();
            if (paint.tool === 'line') {
                paintCtx.moveTo(paint.startX, paint.startY);
                paintCtx.lineTo(pos.x, pos.y);
            } else if (paint.tool === 'rect') {
                paintCtx.rect(paint.startX, paint.startY, pos.x - paint.startX, pos.y - paint.startY);
            } else if (paint.tool === 'circle') {
                const rx = Math.abs(pos.x - paint.startX) / 2;
                const ry = Math.abs(pos.y - paint.startY) / 2;
                const cx = (paint.startX + pos.x) / 2;
                const cy = (paint.startY + pos.y) / 2;
                paintCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            }
            paintCtx.stroke();
        }
    });

    document.addEventListener('mouseup', () => {
        if (paint.drawing) {
            paint.drawing = false;
            paint.snapshot = null;
            paintStatus.textContent = 'Готово';
        }
    });

    function floodFill(x, y, fillColor) {
        const w = paintCanvas.width, h = paintCanvas.height;
        const img = paintCtx.getImageData(0, 0, w, h);
        const data = img.data;

        const idx = (y * w + x) * 4;
        const startR = data[idx], startG = data[idx + 1], startB = data[idx + 2];

        const hex = fillColor.replace('#', '');
        const fillR = parseInt(hex.substr(0, 2), 16);
        const fillG = parseInt(hex.substr(2, 2), 16);
        const fillB = parseInt(hex.substr(4, 2), 16);

        if (startR === fillR && startG === fillG && startB === fillB) return;

        const stack = [[x, y]];
        const visited = new Uint8Array(w * h);
        const tolerance = 30;

        while (stack.length) {
            const [cx, cy] = stack.pop();
            if (cx < 0 || cx >= w || cy < 0 || cy >= h) continue;
            const vi = cy * w + cx;
            if (visited[vi]) continue;
            visited[vi] = 1;

            const i = vi * 4;
            const r = data[i], g = data[i + 1], b = data[i + 2];

            if (Math.abs(r - startR) > tolerance ||
                Math.abs(g - startG) > tolerance ||
                Math.abs(b - startB) > tolerance) continue;

            data[i] = fillR;
            data[i + 1] = fillG;
            data[i + 2] = fillB;
            data[i + 3] = 255;

            stack.push([cx + 1, cy]);
            stack.push([cx - 1, cy]);
            stack.push([cx, cy + 1]);
            stack.push([cx, cy - 1]);
        }

        paintCtx.putImageData(img, 0, 0);
        paintStatus.textContent = 'Залито';
    }

    // ==================== CMD ====================
    const cmdOutput = document.getElementById('cmdOutput');
    const cmdInput = document.getElementById('cmdInput');
    const cmdBody = document.getElementById('cmdBody');

    let cmdCommands = {};
    let cmdHistory = [];
    let cmdHistoryIndex = -1;
    let cmdWelcomeShown = false;

    fetch('commands.json?t=' + Date.now())
        .then(r => r.text())
        .then(text => {
            try {
                const data = JSON.parse(text);
                cmdCommands = data.commands || {};
            } catch (e) {
                console.error('commands.json не распарсился:', e);
            }
        })
        .catch(err => console.error('Не удалось загрузить commands.json:', err));

    function cmdPrint(text, className) {
        const line = document.createElement('div');
        line.className = 'cmd-line' + (className ? ' ' + className : '');
        line.textContent = text;
        cmdOutput.appendChild(line);
        cmdOutput.scrollTop = cmdOutput.scrollHeight;
    }

    function cmdPrintWelcome() {
        if (cmdWelcomeShown) return;
        cmdWelcomeShown = true;
        cmdPrint('ZephyrOS [Version 1.0.2026]');
        cmdPrint('(c) Chikagisoft Corporation. Все права защищены.');
        cmdPrint('');
        cmdPrint('Введите "help" для списка команд.', 'cmd-line-info');
        cmdPrint('');
    }

    function cmdRun(rawInput) {
        const input = rawInput.trim();
        if (input === '') return;

        cmdPrint('C:\\ZephyrOS>' + input, 'cmd-line-echo');
        cmdHistory.push(input);
        cmdHistoryIndex = cmdHistory.length;

        const lower = input.toLowerCase();

        if (lower === 'clear' || lower === 'cls') { cmdOutput.innerHTML = ''; return; }
        if (lower === 'time') {
            const now = new Date();
            cmdPrint('Текущее время: ' + now.toLocaleTimeString('ru-RU'));
            return;
        }
        if (lower === 'date') {
            const now = new Date();
            cmdPrint('Текущая дата: ' + now.toLocaleDateString('ru-RU'));
            return;
        }
        if (lower === 'bsod') {
            cmdPrint('Запуск BSOD...', 'cmd-line-error');
            setTimeout(() => { window.location.href = 'bsod.html'; }, 500);
            return;
        }
        if (lower === 'play') {
            cmdPrint('▶ Запускаю Zephyr Player...', 'cmd-line-success');
            openWindow('player');
            if (playlist.length > 0 && audio.paused) {
                if (!audio.src) playTrack(0);
                else playBtn.click();
            }
            return;
        }
        if (lower === 'doom') {
            cmdPrint('🎮 Запускаю ZDOOM...', 'cmd-line-success');
            openWindow('doom');
            return;
        }
        if (lower === 'exit' || lower === 'quit') { closeWindow('cmd'); return; }

        if (cmdCommands[lower]) {
            const cmd = cmdCommands[lower];
            if (cmd.output) {
                cmd.output.split('\n').forEach(line => cmdPrint(line));
            } else {
                cmdPrint('(команда без вывода)');
            }
            return;
        }

        cmdPrint(`"${input}" не является внутренней или внешней командой.`, 'cmd-line-error');
        cmdPrint('Проверьте правильность ввода и попробуйте снова.', 'cmd-line-error');
    }

    cmdInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const value = cmdInput.value;
            cmdInput.value = '';
            cmdRun(value);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (cmdHistoryIndex > 0) {
                cmdHistoryIndex--;
                cmdInput.value = cmdHistory[cmdHistoryIndex] || '';
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (cmdHistoryIndex < cmdHistory.length - 1) {
                cmdHistoryIndex++;
                cmdInput.value = cmdHistory[cmdHistoryIndex] || '';
            } else {
                cmdHistoryIndex = cmdHistory.length;
                cmdInput.value = '';
            }
        }
    });

    cmdBody.addEventListener('click', () => cmdInput.focus());

    // ==================== ZDOOM ====================
    const doomCanvas = document.getElementById('doomCanvas');
    const doomCtx = doomCanvas.getContext('2d');
    const doomOverlay = document.getElementById('doomOverlay');
    const doomStartBtn = document.getElementById('doomStartBtn');
    const doomBossBtn = document.getElementById('doomBossBtn');
    const doomAmmoEl = document.getElementById('doomAmmo');
    const doomHealthEl = document.getElementById('doomHealth');
    const doomKillsEl = document.getElementById('doomKills');
    const doomEnemiesEl = document.getElementById('doomEnemies');
    const doomFaceEl = document.getElementById('doomFace');
    const doomMessageEl = document.getElementById('doomMessage');
    const doomTitleText = document.querySelector('#doomWindow .title-text');

    const DOOM_W = 640;
    const DOOM_H = 400;
    const DOOM_FOV = Math.PI / 3;
    const DOOM_HALF_FOV = DOOM_FOV / 2;
    const DOOM_MAP_W = 16;
    const DOOM_MAP_H = 16;

    // ===== Генератор карты =====
    function doomIsReachable(map, sx, sy, tx, ty) {
        if (map[sy][sx] !== 0 || map[ty][tx] !== 0) return false;
        const visited = Array(DOOM_MAP_H).fill(0).map(() => Array(DOOM_MAP_W).fill(false));
        const queue = [[sx, sy]];
        visited[sy][sx] = true;
        while (queue.length) {
            const [x, y] = queue.shift();
            if (x === tx && y === ty) return true;
            const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
            for (const [dx, dy] of dirs) {
                const nx = x + dx, ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= DOOM_MAP_W || ny >= DOOM_MAP_H) continue;
                if (visited[ny][nx]) continue;
                if (map[ny][nx] !== 0) continue;
                visited[ny][nx] = true;
                queue.push([nx, ny]);
            }
        }
        return false;
    }

    function doomGenerateMap(density) {
        density = density || 0.3;
        let attempts = 0;
        while (attempts < 50) {
            attempts++;
            const map = Array(DOOM_MAP_H).fill(0).map(() => Array(DOOM_MAP_W).fill(0));
            for (let x = 0; x < DOOM_MAP_W; x++) { map[0][x] = 1; map[DOOM_MAP_H - 1][x] = 1; }
            for (let y = 0; y < DOOM_MAP_H; y++) { map[y][0] = 1; map[y][DOOM_MAP_W - 1] = 1; }
            for (let y = 1; y < DOOM_MAP_H - 1; y++) {
                for (let x = 1; x < DOOM_MAP_W - 1; x++) {
                    if (Math.random() < density) map[y][x] = 1;
                }
            }
            if (doomIsReachable(map, 1, 1, DOOM_MAP_W - 2, DOOM_MAP_H - 2)) return map;
        }
        const map = Array(DOOM_MAP_H).fill(0).map(() => Array(DOOM_MAP_W).fill(0));
        for (let x = 0; x < DOOM_MAP_W; x++) { map[0][x] = 1; map[DOOM_MAP_H-1][x] = 1; }
        for (let y = 0; y < DOOM_MAP_H; y++) { map[y][0] = 1; map[y][DOOM_MAP_W-1] = 1; }
        return map;
    }

    function doomFreeCells(map) {
        const cells = [];
        for (let y = 1; y < DOOM_MAP_H - 1; y++) {
            for (let x = 1; x < DOOM_MAP_W - 1; x++) {
                if (map[y][x] === 0) cells.push({ x: x + 0.5, y: y + 0.5, cx: x, cy: y });
            }
        }
        return cells;
    }

    function doomGenerateLevel(index) {
        const isBoss = index === 4;
        const levelNum = index + 1;

        let map, player, enemies, ammo;

        if (isBoss) {
            map = Array(DOOM_MAP_H).fill(0).map(() => Array(DOOM_MAP_W).fill(0));
            for (let x = 0; x < DOOM_MAP_W; x++) { map[0][x] = 1; map[DOOM_MAP_H-1][x] = 1; }
            for (let y = 0; y < DOOM_MAP_H; y++) { map[y][0] = 1; map[y][DOOM_MAP_W-1] = 1; }
            const pillars = [[3,3],[12,3],[3,12],[12,12]];
            pillars.forEach(([px, py]) => { map[py][px] = 1; });

            player = { x: 8, y: 14, angle: -Math.PI / 2 };
            enemies = [
                { x: 8, y: 4, health: 2000, type: 'boss' },
                { x: 4, y: 6, health: 400, type: 'imp' },
                { x: 12, y: 6, health: 400, type: 'imp' },
                { x: 6, y: 10, health: 400, type: 'imp' },
                { x: 10, y: 10, health: 400, type: 'imp' }
            ];
            ammo = 100;

            return {
                name: 'E1M' + levelNum + ': ZEPHYR LORD',
                isBoss: true,
                weapon: 'shotgun',
                map, player, enemies, ammo
            };
        }

        const density = 0.25 + index * 0.05;
        map = doomGenerateMap(density);
        let freeCells = doomFreeCells(map);
        if (freeCells.length < 10) {
            map = doomGenerateMap(0.2);
            freeCells = doomFreeCells(map);
        }

        player = { x: 1.5, y: 1.5, angle: 0 };
        const enemyCount = 4 + index * 2;
        const baseHealth = 30 + index * 15;

        enemies = [];
        const usedCells = [];
        let tries = 0;
        while (enemies.length < enemyCount && tries < 300) {
            tries++;
            const cell = freeCells[Math.floor(Math.random() * freeCells.length)];
            const dx = cell.x - player.x;
            const dy = cell.y - player.y;
            if (Math.sqrt(dx * dx + dy * dy) < 3) continue;
            if (usedCells.some(c => c.cx === cell.cx && c.cy === cell.cy)) continue;
            usedCells.push(cell);
            enemies.push({
                x: cell.x,
                y: cell.y,
                health: baseHealth + Math.floor(Math.random() * 20),
                type: 'imp'
            });
        }

        ammo = 40 + index * 20;

        return {
            name: 'E1M' + levelNum + ': Сектор ' + (Math.floor(Math.random() * 900) + 100),
            isBoss: false,
            weapon: 'pistol',
            map, player, enemies, ammo
        };
    }

    const DOOM_LEVELS = [];
    for (let i = 0; i < 5; i++) {
        DOOM_LEVELS.push(doomGenerateLevel(i));
    }

    let DOOM_MAP = DOOM_LEVELS[0].map;
    let DOOM_MAP_SIZE = DOOM_MAP.length;
    let doomCurrentLevel = 0;
    let doomWeapon = 'pistol';

    let doomState = {
        running: false,
        paused: false,
        player: { x: 2, y: 2, angle: 0, health: 100 },
        ammo: 50,
        kills: 0,
        totalEnemies: 0,
        enemies: [],
        projectiles: [],
        keys: {},
        lastShot: 0,
        damageFlash: 0,
        messageTimer: null,
        levelTransition: false,
        gameWon: false
    };

    function doomLoadLevel(index) {
        if (index >= DOOM_LEVELS.length) index = 0;
        doomCurrentLevel = index;
        const lvl = DOOM_LEVELS[index];

        DOOM_MAP = lvl.map;
        DOOM_MAP_SIZE = DOOM_MAP.length;
        doomWeapon = lvl.weapon || 'pistol';

        doomState.player = {
            x: lvl.player.x,
            y: lvl.player.y,
            angle: lvl.player.angle,
            health: 100
        };
        doomState.ammo = lvl.ammo;
        doomState.kills = 0;
        doomState.damageFlash = 0;
        doomState.keys = {};
        doomState.paused = false;
        doomState.levelTransition = false;
        doomState.projectiles = [];

        doomState.enemies = lvl.enemies.map(e => ({
            x: e.x,
            y: e.y,
            health: e.health,
            maxHealth: e.health,
            alive: true,
            type: e.type || 'imp',
            lastShot: 0,
            shootCooldown: e.type === 'boss' ? 1200 : (1800 + Math.random() * 800),
            speed: e.type === 'boss' ? 1.5 : (0.6 + Math.random() * 0.4)
        }));
        doomState.totalEnemies = doomState.enemies.length;

        if (doomTitleText) doomTitleText.textContent = 'ZDOOM — ' + lvl.name;

        doomUpdateHUD();
    }

    function doomCanMove(x, y) {
        const gx = Math.floor(x);
        const gy = Math.floor(y);
        if (gx < 0 || gy < 0 || gx >= DOOM_MAP_SIZE || gy >= DOOM_MAP_SIZE) return false;
        return DOOM_MAP[gy][gx] === 0;
    }

    function doomCastRay(angle, px, py) {
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        let dist = 0;
        const maxDist = 20;
        const step = 0.02;
        while (dist < maxDist) {
            dist += step;
            const x = px + cos * dist;
            const y = py + sin * dist;
            const gx = Math.floor(x);
            const gy = Math.floor(y);
            if (gx < 0 || gy < 0 || gx >= DOOM_MAP_SIZE || gy >= DOOM_MAP_SIZE) return { dist };
            if (DOOM_MAP[gy][gx] === 1) return { dist };
        }
        return { dist: maxDist };
    }

    function doomRender() {
        const { player, enemies } = doomState;

        doomCtx.fillStyle = '#1a0808';
        doomCtx.fillRect(0, 0, DOOM_W, DOOM_H / 2);
        doomCtx.fillStyle = '#2a1505';
        doomCtx.fillRect(0, DOOM_H / 2, DOOM_W, DOOM_H / 2);

        const colWidth = 4;
        const numCols = Math.ceil(DOOM_W / colWidth);
        const zBuffer = new Array(numCols);

        for (let i = 0; i < numCols; i++) {
            const rayAngle = player.angle - DOOM_HALF_FOV + (i / numCols) * DOOM_FOV;
            const ray = doomCastRay(rayAngle, player.x, player.y);
            zBuffer[i] = ray.dist;

            const correctedDist = ray.dist * Math.cos(rayAngle - player.angle);
            const wallHeight = Math.min(DOOM_H, (DOOM_H * 1.2) / correctedDist);
            const wallTop = (DOOM_H - wallHeight) / 2;

            const brightness = Math.max(0.15, Math.min(1, 3 / correctedDist));
            const r = Math.floor(180 * brightness);
            const g = Math.floor(30 * brightness);
            const b = Math.floor(30 * brightness);

            doomCtx.fillStyle = `rgb(${r},${g},${b})`;
            doomCtx.fillRect(i * colWidth, wallTop, colWidth, wallHeight);
        }

        const sortedEnemies = enemies
            .filter(e => e.alive)
            .map(e => {
                const dx = e.x - player.x;
                const dy = e.y - player.y;
                return { e, dist: Math.sqrt(dx * dx + dy * dy), dx, dy };
            })
            .sort((a, b) => b.dist - a.dist);

        sortedEnemies.forEach(({ e, dist, dx, dy }) => {
            const angleToEnemy = Math.atan2(dy, dx);
            let angleDiff = angleToEnemy - player.angle;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            if (Math.abs(angleDiff) > DOOM_HALF_FOV + 0.3) return;

            const screenX = (0.5 + angleDiff / DOOM_FOV) * DOOM_W;
            const isBoss = e.type === 'boss';
            const sizeFactor = isBoss ? 1.6 : 1.0;
            const size = Math.min(DOOM_H, (DOOM_H * sizeFactor) / dist);
            const screenY = (DOOM_H - size) / 2;

            const colIndex = Math.floor((screenX / DOOM_W) * numCols);
            if (colIndex >= 0 && colIndex < numCols && zBuffer[colIndex] < dist) return;

            const cx = screenX;
            const cy = screenY + size / 2;
            const halfSize = size * 0.3;

            if (isBoss) {
                doomCtx.fillStyle = '#4a0a0a';
                doomCtx.fillRect(cx - halfSize, cy - halfSize, halfSize * 2, halfSize * 2);

                doomCtx.fillStyle = '#ff0000';
                const eyeSize = Math.max(3, size * 0.09);
                doomCtx.fillRect(cx - halfSize * 0.6 - eyeSize / 2, cy - halfSize * 0.4, eyeSize, eyeSize);
                doomCtx.fillRect(cx + halfSize * 0.6 - eyeSize / 2, cy - halfSize * 0.4, eyeSize, eyeSize);

                doomCtx.fillStyle = '#000';
                doomCtx.fillRect(cx - halfSize * 0.7, cy + halfSize * 0.15, halfSize * 1.4, size * 0.12);

                doomCtx.fillStyle = '#fff';
                for (let t = 0; t < 5; t++) {
                    const toothX = cx - halfSize * 0.7 + (t + 0.5) * (halfSize * 1.4 / 5);
                    doomCtx.fillRect(toothX - 2, cy + halfSize * 0.15, 4, size * 0.06);
                }

                doomCtx.fillStyle = '#ffcc00';
                const crownY = cy - halfSize - 8;
                for (let t = 0; t < 5; t++) {
                    const crownX = cx - halfSize * 0.8 + t * (halfSize * 1.6 / 4);
                    doomCtx.beginPath();
                    doomCtx.moveTo(crownX - 4, crownY);
                    doomCtx.lineTo(crownX, crownY - 12);
                    doomCtx.lineTo(crownX + 4, crownY);
                    doomCtx.fill();
                }
            } else {
                doomCtx.fillStyle = '#8a1a1a';
                doomCtx.fillRect(cx - halfSize, cy - halfSize, halfSize * 2, halfSize * 2);

                doomCtx.fillStyle = '#ffcc00';
                const eyeSize = Math.max(2, size * 0.06);
                doomCtx.fillRect(cx - halfSize * 0.5 - eyeSize / 2, cy - halfSize * 0.4, eyeSize, eyeSize);
                doomCtx.fillRect(cx + halfSize * 0.5 - eyeSize / 2, cy - halfSize * 0.4, eyeSize, eyeSize);

                doomCtx.fillStyle = '#000';
                doomCtx.fillRect(cx - halfSize * 0.5, cy + halfSize * 0.2, halfSize, size * 0.08);
            }

            if (dist < 12 || isBoss) {
                const hpWidth = halfSize * 1.5;
                const hpHeight = isBoss ? 5 : 3;
                const hpX = cx - hpWidth / 2;
                const hpY = cy - halfSize - (isBoss ? 18 : 8);
                doomCtx.fillStyle = '#000';
                doomCtx.fillRect(hpX - 1, hpY - 1, hpWidth + 2, hpHeight + 2);
                doomCtx.fillStyle = isBoss ? '#ff3300' : '#00ff00';
                doomCtx.fillRect(hpX, hpY, hpWidth * (e.health / e.maxHealth), hpHeight);

                if (isBoss) {
                    doomCtx.fillStyle = '#ffcc00';
                    doomCtx.font = 'bold 10px "Courier New"';
                    doomCtx.textAlign = 'center';
                    doomCtx.fillText('BOSS', cx, hpY - 4);
                }
            }
        });

        // ===== СНАРЯДЫ БОССА =====
        doomState.projectiles.forEach(p => {
            const dx = p.x - player.x;
            const dy = p.y - player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const angleToP = Math.atan2(dy, dx);
            let angleDiff = angleToP - player.angle;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            if (Math.abs(angleDiff) > DOOM_HALF_FOV + 0.2) return;

            const screenX = (0.5 + angleDiff / DOOM_FOV) * DOOM_W;
            const size = Math.min(DOOM_H, (DOOM_H * 0.5) / dist);
            const screenY = DOOM_H / 2;

            const colIndex = Math.floor((screenX / DOOM_W) * numCols);
            if (colIndex >= 0 && colIndex < numCols && zBuffer[colIndex] < dist) return;

            const radius = Math.max(6, size * 0.4);

            const grad = doomCtx.createRadialGradient(screenX, screenY, 0, screenX, screenY, radius * 2);
            grad.addColorStop(0, 'rgba(255, 255, 200, 1)');
            grad.addColorStop(0.3, 'rgba(255, 150, 0, 0.9)');
            grad.addColorStop(0.7, 'rgba(255, 50, 0, 0.4)');
            grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
            doomCtx.fillStyle = grad;
            doomCtx.beginPath();
            doomCtx.arc(screenX, screenY, radius * 2, 0, Math.PI * 2);
            doomCtx.fill();

            doomCtx.fillStyle = '#ffffff';
            doomCtx.beginPath();
            doomCtx.arc(screenX, screenY, radius * 0.4, 0, Math.PI * 2);
            doomCtx.fill();

            doomCtx.fillStyle = 'rgba(255, 200, 0, 0.8)';
            doomCtx.beginPath();
            doomCtx.arc(screenX, screenY, radius * 0.7 + Math.random() * 2, 0, Math.PI * 2);
            doomCtx.fill();
        });

        // Прицел
        doomCtx.strokeStyle = '#ffcc00';
        doomCtx.lineWidth = 2;
        doomCtx.beginPath();
        doomCtx.moveTo(DOOM_W / 2 - 8, DOOM_H / 2);
        doomCtx.lineTo(DOOM_W / 2 - 3, DOOM_H / 2);
        doomCtx.moveTo(DOOM_W / 2 + 3, DOOM_H / 2);
        doomCtx.lineTo(DOOM_W / 2 + 8, DOOM_H / 2);
        doomCtx.moveTo(DOOM_W / 2, DOOM_H / 2 - 8);
        doomCtx.lineTo(DOOM_W / 2, DOOM_H / 2 - 3);
        doomCtx.moveTo(DOOM_W / 2, DOOM_H / 2 + 3);
        doomCtx.lineTo(DOOM_W / 2, DOOM_H / 2 + 8);
        doomCtx.stroke();

        if (doomWeapon === 'shotgun') {
            doomCtx.fillStyle = '#4a3010';
            doomCtx.fillRect(DOOM_W / 2 - 60, DOOM_H - 70, 120, 70);
            doomCtx.fillStyle = '#2a1808';
            doomCtx.fillRect(DOOM_W / 2 - 20, DOOM_H - 120, 40, 55);
            doomCtx.fillStyle = '#1a0f05';
            doomCtx.fillRect(DOOM_W / 2 - 6, DOOM_H - 140, 12, 30);
            doomCtx.fillStyle = '#333';
            doomCtx.fillRect(DOOM_W / 2 - 14, DOOM_H - 155, 12, 25);
            doomCtx.fillRect(DOOM_W / 2 + 2, DOOM_H - 155, 12, 25);
        } else {
            doomCtx.fillStyle = '#555';
            doomCtx.fillRect(DOOM_W / 2 - 30, DOOM_H - 60, 60, 60);
            doomCtx.fillStyle = '#333';
            doomCtx.fillRect(DOOM_W / 2 - 10, DOOM_H - 90, 20, 40);
            doomCtx.fillStyle = '#222';
            doomCtx.fillRect(DOOM_W / 2 - 4, DOOM_H - 110, 8, 30);
        }

        if (Date.now() - doomState.lastShot < 80) {
            doomCtx.fillStyle = 'rgba(255, 200, 0, 0.7)';
            doomCtx.beginPath();
            if (doomWeapon === 'shotgun') {
                doomCtx.arc(DOOM_W / 2, DOOM_H - 150, 40, 0, Math.PI * 2);
            } else {
                doomCtx.arc(DOOM_W / 2, DOOM_H - 110, 25, 0, Math.PI * 2);
            }
            doomCtx.fill();
        }

        if (doomState.damageFlash > 0) {
            doomCtx.fillStyle = `rgba(255, 0, 0, ${doomState.damageFlash * 0.5})`;
            doomCtx.fillRect(0, 0, DOOM_W, DOOM_H);
            doomState.damageFlash -= 0.05;
        }
    }

    function doomUpdateHUD() {
        doomAmmoEl.textContent = doomState.ammo;
        doomHealthEl.textContent = Math.max(0, Math.round(doomState.player.health));
        doomKillsEl.textContent = doomState.kills;
        const aliveEnemies = doomState.enemies.filter(e => e.alive).length;
        doomEnemiesEl.textContent = aliveEnemies;

        const hp = doomState.player.health;
        if (hp > 80) doomFaceEl.textContent = '😠';
        else if (hp > 50) doomFaceEl.textContent = '😐';
        else if (hp > 25) doomFaceEl.textContent = '😰';
        else if (hp > 0) doomFaceEl.textContent = '😱';
        else doomFaceEl.textContent = '💀';
    }

    function doomShowMessage(text, duration) {
        doomMessageEl.textContent = text;
        doomMessageEl.classList.add('show');
        if (doomState.messageTimer) clearTimeout(doomState.messageTimer);
        doomState.messageTimer = setTimeout(() => {
            doomMessageEl.classList.remove('show');
        }, duration || 1500);
    }

    function doomCheckWin() {
        const alive = doomState.enemies.filter(e => e.alive).length;
        if (alive === 0 && !doomState.levelTransition) {
            doomState.levelTransition = true;
            doomShowMessage('УРОВЕНЬ ПРОЙДЕН!', 2000);

            setTimeout(() => {
                if (!doomState.running) return;
                const nextLevel = doomCurrentLevel + 1;

                if (nextLevel >= DOOM_LEVELS.length) {
                    doomWin();
                    return;
                }

                doomLoadLevel(nextLevel);
                doomShowMessage('УРОВЕНЬ ' + (doomCurrentLevel + 1) + ' — ' + DOOM_LEVELS[doomCurrentLevel].name, 2000);
                doomLastFrame = performance.now();
                startDoomMusic(nextLevel);
                requestAnimationFrame(doomLoop);
            }, 2000);
        }
    }

    function doomShoot() {
        if (!doomState.running || doomState.paused) return;
        if (doomState.levelTransition) return;
        if (doomState.ammo <= 0) {
            doomShowMessage('НЕТ ПАТРОНОВ');
            return;
        }
        if (Date.now() - doomState.lastShot < 200) return;

        doomState.ammo--;
        doomState.lastShot = Date.now();
        playDoomSfx('shoot', 0.5);
        doomUpdateHUD();

        const { player } = doomState;

        if (doomWeapon === 'shotgun') {
            const pellets = 3;
            let totalHits = 0;
            for (let p = 0; p < pellets; p++) {
                const spread = (Math.random() - 0.5) * 0.18;
                const shootAngle = player.angle + spread;

                let hit = null;
                let minDist = 999;
                doomState.enemies.forEach(e => {
                    if (!e.alive) return;
                    const dx = e.x - player.x;
                    const dy = e.y - player.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const angleToEnemy = Math.atan2(dy, dx);
                    let angleDiff = angleToEnemy - shootAngle;
                    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

                    if (Math.abs(angleDiff) < 0.1 && dist < 12 && dist < minDist) {
                        hit = e;
                        minDist = dist;
                    }
                });

                if (hit) {
                    hit.health -= 20;
                    totalHits++;
                    if (hit.health <= 0) {
                        hit.alive = false;
                        doomState.kills++;
                        doomShowMessage('УБИТ!');
                        playDoomSfx('kill', 0.7);
                    }
                }
            }
            if (totalHits > 0 && doomState.enemies.some(e => e.alive)) {
                playDoomSfx('hit', 0.5);
            }
            doomUpdateHUD();
            doomCheckWin();
            return;
        }

        let hit = null;
        let minDist = 999;
        doomState.enemies.forEach(e => {
            if (!e.alive) return;
            const dx = e.x - player.x;
            const dy = e.y - player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const angleToEnemy = Math.atan2(dy, dx);
            let angleDiff = angleToEnemy - player.angle;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            if (Math.abs(angleDiff) < 0.15 && dist < 15 && dist < minDist) {
                hit = e;
                minDist = dist;
            }
        });

        if (hit) {
            hit.health -= 15;
            if (hit.health <= 0) {
                hit.alive = false;
                doomState.kills++;
                doomShowMessage('УБИТ!');
                playDoomSfx('kill', 0.7);
            } else {
                playDoomSfx('hit', 0.5);
            }
            doomUpdateHUD();
            doomCheckWin();
        }
    }

    function doomEnemiesUpdate(dt) {
        const { player } = doomState;
        const now = Date.now();

        doomState.enemies.forEach(e => {
            if (!e.alive) return;
            const dx = player.x - e.x;
            const dy = player.y - e.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // ===== ДВИЖЕНИЕ =====
            const visionRange = e.type === 'boss' ? 20 : 12;
            const stopDistance = e.type === 'boss' ? 3 : 1.5;

            if (dist < visionRange && dist > stopDistance) {
                const dirX = dx / dist;
                const dirY = dy / dist;
                const moveStep = e.speed * dt;

                const newX = e.x + dirX * moveStep;
                const newY = e.y + dirY * moveStep;

                if (doomCanMove(newX, e.y)) e.x = newX;
                if (doomCanMove(e.x, newY)) e.y = newY;
            }

            // ===== АТАКИ =====
            const attackRange = e.type === 'boss' ? 12 : 8;

            if (e.type === 'boss') {
                if (dist < attackRange && now - e.lastShot > e.shootCooldown) {
                    e.lastShot = now;
                    doomState.projectiles.push({
                        x: e.x,
                        y: e.y,
                        dirX: dx / dist,
                        dirY: dy / dist,
                        speed: 10,
                        life: 3,
                        damage: 20
                    });
                    playDoomSfx('shoot', 0.4);
                }
            } else {
                if (dist < attackRange && now - e.lastShot > e.shootCooldown) {
                    e.lastShot = now;
                    if (Math.random() < 0.4) {
                        const damage = 3 + Math.random() * 4;
                        player.health -= damage;
                        doomState.damageFlash = 1;
                        doomFaceEl.classList.add('hit');
                        setTimeout(() => doomFaceEl.classList.remove('hit'), 100);
                        playDoomSfx('pain', 0.55);
                        doomUpdateHUD();
                        if (player.health <= 0) doomGameOver();
                    }
                }
            }
        });

        // ===== СНАРЯДЫ =====
        for (let i = doomState.projectiles.length - 1; i >= 0; i--) {
            const p = doomState.projectiles[i];
            const step = p.speed * dt;
            const nx = p.x + p.dirX * step;
            const ny = p.y + p.dirY * step;

            if (!doomCanMove(nx, ny)) {
                doomState.projectiles.splice(i, 1);
                continue;
            }

            p.x = nx;
            p.y = ny;
            p.life -= dt;

            const pdx = player.x - p.x;
            const pdy = player.y - p.y;
            const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
            if (pdist < 0.5) {
                player.health -= p.damage;
                doomState.damageFlash = 1;
                doomFaceEl.classList.add('hit');
                setTimeout(() => doomFaceEl.classList.remove('hit'), 100);
                playDoomSfx('pain', 0.6);
                doomUpdateHUD();
                doomState.projectiles.splice(i, 1);
                if (player.health <= 0) doomGameOver();
                continue;
            }

            if (p.life <= 0) {
                doomState.projectiles.splice(i, 1);
            }
        }
    }

    let doomLastFrame = 0;

    function doomLoop(ts) {
        if (!doomState.running) return;

        const dt = Math.min(100, ts - doomLastFrame) / 1000;
        doomLastFrame = ts;

        if (!doomState.paused && !doomState.levelTransition) {
            const { player } = doomState;
            const moveSpeed = 3 * dt;
            const rotSpeed = 2 * dt;
            const keys = doomState.keys;

            let dx = 0, dy = 0;
            const sin = Math.sin(player.angle);
            const cos = Math.cos(player.angle);

            if (keys['KeyW'] || keys['ArrowUp']) { dx += cos * moveSpeed; dy += sin * moveSpeed; }
            if (keys['KeyS'] || keys['ArrowDown']) { dx -= cos * moveSpeed; dy -= sin * moveSpeed; }
            if (keys['KeyA']) { dx += sin * moveSpeed; dy -= cos * moveSpeed; }
            if (keys['KeyD']) { dx -= sin * moveSpeed; dy += cos * moveSpeed; }

            if (doomCanMove(player.x + dx, player.y)) player.x += dx;
            if (doomCanMove(player.x, player.y + dy)) player.y += dy;

            if (keys['ArrowLeft'] || keys['KeyQ']) player.angle -= rotSpeed;
            if (keys['ArrowRight'] || keys['KeyE']) player.angle += rotSpeed;

            doomEnemiesUpdate(dt);
        }

        doomRender();

        if (doomState.running) {
            requestAnimationFrame(doomLoop);
        }
    }

    function doomStart(startIndex) {
        if (startIndex === undefined) startIndex = 0;
        doomLoadLevel(startIndex);
        doomState.running = true;
        doomState.paused = false;
        doomState.levelTransition = false;
        doomState.gameWon = false;
        doomOverlay.classList.add('hidden');
        doomShowMessage('УРОВЕНЬ ' + (startIndex + 1) + ' — ' + DOOM_LEVELS[startIndex].name, 2500);
        doomLastFrame = performance.now();
        startDoomMusic(startIndex);
        doomRender();
        requestAnimationFrame(doomLoop);
    }

    function doomGameOver() {
        doomState.running = false;
        stopDoomMusic();
        playDoomSfx('death', 0.8);
        doomOverlay.classList.remove('hidden');
        doomOverlay.querySelector('.doom-overlay-title').textContent = 'ТЫ ПОГИБ';
        doomOverlay.querySelector('.doom-overlay-sub').textContent = 'Убито врагов: ' + doomState.kills;
        doomStartBtn.textContent = '▶ ЗАНОВО';
    }

    function doomWin() {
        doomState.running = false;
        doomState.gameWon = true;
        stopDoomMusic();
        doomOverlay.classList.remove('hidden');
        doomOverlay.querySelector('.doom-overlay-title').textContent = 'ПОБЕДА!';
        doomOverlay.querySelector('.doom-overlay-sub').textContent = 'Ты победил ZEPHYR LORD!';
        doomStartBtn.textContent = '▶ ИГРАТЬ СНОВА';
    }

    doomStartBtn.addEventListener('click', () => {
        doomStart(0);
    });

    if (doomBossBtn) {
        doomBossBtn.addEventListener('click', () => {
            doomStart(4);
        });
    }

    document.addEventListener('keydown', (e) => {
        if (windows.doom.style.display === 'none') return;
        doomState.keys[e.code] = true;
        if (e.code === 'Escape' && doomState.running) {
            doomState.paused = !doomState.paused;
            if (doomState.paused) {
                pauseDoomMusic();
                doomCtx.fillStyle = 'rgba(0,0,0,0.7)';
                doomCtx.fillRect(0, 0, DOOM_W, DOOM_H);
                doomCtx.fillStyle = '#ffcc00';
                doomCtx.font = 'bold 40px "Courier New"';
                doomCtx.textAlign = 'center';
                doomCtx.fillText('ПАУЗА', DOOM_W / 2, DOOM_H / 2);
            } else {
                resumeDoomMusic();
                doomLastFrame = performance.now();
                requestAnimationFrame(doomLoop);
            }
        }
    });

    document.addEventListener('keyup', (e) => {
        if (windows.doom.style.display === 'none') return;
        doomState.keys[e.code] = false;
    });

    doomCanvas.addEventListener('click', () => {
        if (doomState.running && !doomState.paused && !doomState.levelTransition) {
            doomCanvas.requestPointerLock();
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (windows.doom.style.display === 'none') return;
        if (document.pointerLockElement === doomCanvas) {
            doomState.player.angle += e.movementX * 0.003;
        }
    });

    doomCanvas.addEventListener('mousedown', (e) => {
        if (e.button === 0 && doomState.running && !doomState.paused && !doomState.levelTransition) {
            doomShoot();
        }
    });

    doomRender();

    // ==================== СЧЁТЧИК ====================
    const vcTotal = document.getElementById('vcTotal');
    const vcToday = document.getElementById('vcToday');

    function loadCounter() {
        fetch('counter.php?t=' + Date.now())
            .then(r => r.text())
            .then(text => {
                try {
                    const data = JSON.parse(text);
                    if (!data.ok) throw new Error();
                    vcTotal.textContent = '№ ' + data.total;
                    vcToday.textContent = data.today;
                } catch (e) {
                    vcTotal.textContent = '?';
                    vcToday.textContent = '?';
                }
            })
            .catch(() => {
                vcTotal.textContent = '?';
                vcToday.textContent = '?';
            });
    }
    loadCounter();

    // ==================== ВЫКЛЮЧЕНИЕ ====================
    const shutdownScreen = document.getElementById('shutdownScreen');
    const startShutdown = document.getElementById('startShutdown');
    if (startShutdown) {
        startShutdown.addEventListener('click', () => {
            startMenu.style.display = 'none';
            playSfx('close');
            shutdownScreen.style.display = 'flex';
            setTimeout(() => {
                document.body.innerHTML = '<div style="background:#000;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;font-family:Tahoma;font-size:18px;text-align:center;">Теперь питание компьютера можно отключить.<br><br><small style="color:#888;">Обнови страницу, чтобы вернуться</small></div>';
            }, 3200);
        });
    }

    // ==================== ГОСТЕВАЯ КНИГА ====================
    const gbPanel = document.getElementById('guestbookPanel');
    const gbToggle = document.getElementById('guestbookToggle');
    const gbMessages = document.getElementById('gbMessages');
    const gbName = document.getElementById('gbName');
    const gbMessage = document.getElementById('gbMessage');
    const gbSubmit = document.getElementById('gbSubmit');
    const gbStatus = document.getElementById('gbStatus');

    if (gbToggle) {
        gbToggle.addEventListener('click', () => {
            gbPanel.classList.toggle('collapsed');
            playSfx('click');
        });
    }

    function loadGuestbook() {
        if (!gbMessages) return;
        gbMessages.innerHTML = '<div class="gb-loading">Загрузка...</div>';
        fetch('guestbook.php?t=' + Date.now())
            .then(r => r.text())
            .then(text => {
                try {
                    const data = JSON.parse(text);
                    if (!data.ok) throw new Error(data.error || 'Ошибка');
                    renderMessages(data.messages);
                } catch (err) {
                    console.error('Ответ сервера:', text);
                    gbMessages.innerHTML = '<div class="gb-empty">Не удалось загрузить 🥲</div>';
                }
            })
            .catch(err => {
                console.error(err);
                gbMessages.innerHTML = '<div class="gb-empty">Не удалось загрузить 🥲</div>';
            });
    }

    function renderMessages(messages) {
        if (!messages || messages.length === 0) {
            gbMessages.innerHTML = '<div class="gb-empty">Пока никто не писал. Будь первым!</div>';
            return;
        }
        gbMessages.innerHTML = '';
        messages.forEach(m => {
            const el = document.createElement('div');
            el.className = 'gb-msg';
            el.innerHTML = `
                <div class="gb-msg-name">${escapeHtml(m.name)}<span class="gb-msg-date">${escapeHtml(m.date || '')}</span></div>
                <div class="gb-msg-text">${escapeHtml(m.message)}</div>
            `;
            gbMessages.appendChild(el);
        });
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    if (gbSubmit) {
        gbSubmit.addEventListener('click', () => {
            const name = gbName.value.trim();
            const message = gbMessage.value.trim();
            if (!name || !message) {
                gbStatus.textContent = '⚠ Заполни имя и сообщение';
                gbStatus.className = 'gb-status err';
                playSfx('error');
                return;
            }

            gbSubmit.disabled = true;
            gbSubmit.textContent = '⏳ Отправка...';
            gbStatus.textContent = '';

            const fd = new FormData();
            fd.append('name', name);
            fd.append('message', message);

            fetch('guestbook.php', { method: 'POST', body: fd })
                .then(r => r.text())
                .then(text => {
                    let data;
                    try { data = JSON.parse(text); }
                    catch { throw new Error('Сервер вернул некорректный ответ'); }
                    if (!data.ok) throw new Error(data.error);
                    gbStatus.textContent = '✓ Отправлено!';
                    gbStatus.className = 'gb-status ok';
                    gbMessage.value = '';
                    playSfx('click');
                    loadGuestbook();
                })
                .catch(err => {
                    gbStatus.textContent = '⚠ ' + err.message;
                    gbStatus.className = 'gb-status err';
                    playSfx('error');
                })
                .finally(() => {
                    gbSubmit.disabled = false;
                    gbSubmit.textContent = '📨 Отправить';
                });
        });
    }

    loadGuestbook();

    // ==================== ИНИЦИАЛИЗАЦИЯ ====================
    function initDesktop() {
        Object.values(windows).forEach(win => {
            if (win) makeDraggable(win);
        });

        Object.values(windows).forEach(win => {
            if (win) win.addEventListener('mousedown', () => bringToFront(win));
        });

        openWindow('player');
        updateTaskbar();
    }

    const cmdWindowEl = windows.cmd;
    const cmdObserver = new MutationObserver(() => {
        if (cmdWindowEl.style.display !== 'none') {
            cmdPrintWelcome();
            setTimeout(() => cmdInput.focus(), 50);
        }
    });
    cmdObserver.observe(cmdWindowEl, { attributes: true, attributeFilter: ['style'] });

    // ==================== ГОРЯЧИЕ КЛАВИШИ ====================
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (windows.doom.style.display !== 'none') return;
        switch (e.code) {
            case 'Space':
                if (windows.snake && windows.snake.style.display === 'none') {
                    e.preventDefault();
                    audio.paused ? audio.play() : audio.pause();
                }
                break;
            case 'ArrowRight':
                if (e.shiftKey) nextBtn.click();
                break;
            case 'ArrowLeft':
                if (e.shiftKey) prevBtn.click();
                break;
        }
    });

})();