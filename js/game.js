/* ═══════════════════════════════════════════════
   CVJ GAME — GAME.JS
   Main game loop, state machine, level orchestration
═══════════════════════════════════════════════ */
const Game = (() => {
    // ── Canvas setup ──────────────────────────────
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');

    // Virtual resolution — game renders at 800×480, scales up to fill window
    const VW = 800, VH = 480;
    let W = VW, H = VH;
    let scale = 1;

    function resize() {
        const winW = window.innerWidth;
        const winH = window.innerHeight - 56;
        scale = Math.min(winW / VW, winH / VH);
        canvas.width = Math.floor(VW * scale);
        canvas.height = Math.floor(VH * scale);
        canvas.style.width = canvas.width + 'px';
        canvas.style.height = canvas.height + 'px';
        canvas.style.display = 'block';
        canvas.style.margin = '0 auto';
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        W = VW; H = VH;
        if (cam) { cam.cw = W; cam.ch = H; }
    }
    window.addEventListener('resize', resize);

    // ── Game State ────────────────────────────────
    let state = 'menu';   // menu | playing | paused | dialogue | levelcomplete | gameover | win
    let levelIdx = 0;
    let player = null;
    let enemies = [];
    let coins = [];
    let powerups = [];
    let portal = null;
    let platforms = [];
    let projectiles = [];
    let particles = null;
    let cam = null;
    let levelData = null;
    let levelTime = 0;
    let totalScore = 0;
    let pendingDialogues = [];
    let triggeredDialogues = new Set();
    let lastTime = 0;
    let rafId = null;
    let bossDefeated = false;

    // ── Public API ────────────────────────────────
    function start() {
        Audio.init();
        Audio.resume();
        Audio.SFX.uiClick();
        levelIdx = 0;
        totalScore = 0;
        UI.showScreen('screen-game');
        // Wait one frame for CSS to apply, then resize + load
        requestAnimationFrame(() => {
            resize();
            _loadLevel(levelIdx);
            state = 'playing';
            if (rafId) cancelAnimationFrame(rafId);
            lastTime = performance.now();
            rafId = requestAnimationFrame(_loop);
        });
    }

    function nextLevel() {
        Audio.SFX.uiClick();
        totalScore = player ? player.score : totalScore;
        levelIdx++;
        if (levelIdx >= LEVELS.length) {
            UI.showWin(totalScore);
            state = 'win';
            Audio.stopMusic();
            return;
        }
        UI.showScreen('screen-game');
        requestAnimationFrame(() => {
            resize();
            _loadLevel(levelIdx);
            state = 'playing';
        });
    }

    function retry() {
        Audio.SFX.uiClick();
        UI.showScreen('screen-game');
        requestAnimationFrame(() => {
            resize();
            _loadLevel(levelIdx);
            state = 'playing';
        });
    }

    function goToStart() {
        Audio.SFX.uiClick();
        Audio.stopMusic();
        state = 'menu';
        UI.showScreen('screen-start');
    }

    function resume() {
        Audio.SFX.uiClick();
        state = 'playing';
        UI.showPause(false);
    }

    // ── Level Loader ──────────────────────────────
    function _loadLevel(idx) {
        levelData = LEVELS[idx];
        levelTime = 0;
        bossDefeated = false;
        triggeredDialogues = new Set();
        pendingDialogues = [...levelData.dialogues];

        // Ensure canvas dimensions
        if (!W || W <= 0) resize();

        // Player
        player = new Player(levelData.spawnX, levelData.spawnY);
        if (totalScore > 0) player.score = totalScore;

        // Camera
        cam = new Camera(W || window.innerWidth, H || window.innerHeight - 56);

        // Platforms
        platforms = levelData.platforms.map(p => ({ ...p }));

        // Enemies
        enemies = levelData.enemies.map(e =>
            new Enemy(e.x, e.y, e.type, e.patrol || 150)
        );

        // Coins
        coins = levelData.coins.map(c => new Coin(c.x, c.y));

        // Power-ups
        powerups = levelData.powerups.map(p => new PowerUp(p.x, p.y, p.kind));

        // Portal
        portal = new Portal(levelData.portal.x, levelData.portal.y, false);
        portal.locked = enemies.length > 0;

        // Particles
        particles = new ParticleSystem();
        projectiles = [];

        // Music
        Audio.playMusic(idx);
    }

    // ── Main Loop ─────────────────────────────────
    function _loop(ts) {
        const dt = Math.min((ts - lastTime) / 1000, 0.05);
        lastTime = ts;

        _update(dt);
        _draw();
        Input.flush();

        if (state !== 'menu' && state !== 'win') {
            rafId = requestAnimationFrame(_loop);
        }
    }

    // ── Update ────────────────────────────────────
    function _update(dt) {
        if (state === 'paused' || state === 'menu' || state === 'win') return;

        // Pause toggle
        if (Input.isPause() && state === 'playing') {
            state = 'paused';
            UI.showPause(true);
            return;
        }
        if (Input.isPause() && state === 'paused') {
            resume(); return;
        }

        // Dialogue
        if (state === 'dialogue') {
            UI.updateDialogue(dt);
            if (Input.isInteract() || Input.isAttack()) {
                if (!UI.advanceDialogue()) {
                    state = 'playing';
                }
            }
            return;
        }

        if (state !== 'playing') return;

        levelTime += dt;

        // Check dialogue triggers
        for (const dlg of pendingDialogues) {
            if (!triggeredDialogues.has(dlg.x) && player.cx > dlg.x) {
                triggeredDialogues.add(dlg.x);
                state = 'dialogue';
                UI.showDialogue(dlg.text, 'GUIA DO SISTEMA');
                break;
            }
        }

        // Player physics
        const nearPlat = Physics.nearPlatforms(player, platforms);
        Physics.applyGravity(player, dt);
        Physics.moveX(player, dt, nearPlat.filter(p => p.solid));
        Physics.moveY(player, dt, nearPlat);
        player.update(dt);

        // Spawn projectile if player shot
        if (player.pendingShot) {
            projectiles.push(new Projectile(player.pendingShot.x, player.pendingShot.y, player.pendingShot.facing));
            player.pendingShot = null;
        }

        // Clamp player in level
        if (player.x < 0) player.x = 0;
        if (player.x + player.w > levelData.width) player.x = levelData.width - player.w;

        // Camera
        cam.follow(player, levelData.width, levelData.height);

        // Enemies
        for (const e of enemies) {
            if (!e.dead) {
                const ep = Physics.nearPlatforms(e, platforms);
                e.update(dt, player, ep);
            } else {
                e.update(dt, player, []);
            }

            // Enemy → Player collision
            if (!e.dead && Physics.overlaps(player, e)) {
                player.takeDamage(e.damage);
                cam.shake(8);
                particles.emitExplosion(player.cx, player.cy, '#ff2244');
            }

            // Player DASH → Enemy
            if (player.dashBox && !e.dead && Physics.overlaps(player.dashBox, e)) {
                e.takeDamage(player.dashPower);
                particles.emitExplosion(e.cx, e.cy, '#00f5ff');
                particles.addFloatText(e.cx, e.y, `-${player.dashPower}`, '#00f5ff', 14);
                cam.shake(4);
                if (e.dead) {
                    player.addScore(e.scoreValue);
                    particles.emitStars(e.cx, e.cy);
                    particles.addFloatText(e.cx, e.y - 30, `+${e.scoreValue}`, '#ffd700', 18);
                }
            }

            // Player MELEE → Enemy
            if (player.attackBox && !e.dead && Physics.overlaps(player.attackBox, e)) {
                e.takeDamage(player.attackPower);
                particles.emitExplosion(e.cx, e.cy, e._mainColor ? e._mainColor() : '#ff00aa');
                particles.addFloatText(e.cx, e.y, `-${player.attackPower}`, '#ff00aa', 14);
                cam.shake(5);
                if (e.dead) {
                    player.addScore(e.scoreValue);
                    particles.emitStars(e.cx, e.cy);
                    particles.addFloatText(e.cx, e.y - 30, `+${e.scoreValue}`, '#ffd700', 18);
                }
                player.attackBox = null; // consume hit once
            }
        }

        // Remove fully dissolved dead enemies
        enemies = enemies.filter(e => !e.dead || e.deathTimer < 0.5);

        // ── Projectile update + collision ─────────────
        for (const pr of projectiles) {
            pr.update(dt);
            if (!pr.alive) continue;
            if (pr.x < -60 || pr.x > levelData.width + 60) { pr.alive = false; continue; }
            for (const e of enemies) {
                if (!e.dead && pr.overlaps(e)) {
                    e.takeDamage(pr.power);
                    particles.emitExplosion(pr.cx, pr.cy, '#00f5ff');
                    particles.addFloatText(pr.cx, pr.cy, `-${pr.power}`, '#00f5ff', 12);
                    cam.shake(3);
                    pr.alive = false;
                    if (e.dead) {
                        player.addScore(e.scoreValue);
                        particles.emitStars(e.cx, e.cy);
                        particles.addFloatText(e.cx, e.y - 30, `+${e.scoreValue}`, '#ffd700', 18);
                    }
                    break;
                }
            }
        }
        projectiles = projectiles.filter(pr => pr.alive);

        // Unlock portal when all enemies dead
        if (enemies.every(e => e.dead || e.deathTimer > 0)) {
            if (portal.locked) {
                portal.locked = false;
                Audio.SFX.door();
                particles.emitStars(portal.cx, portal.cy);
            }
        }

        // Coins
        for (const c of coins) {
            c.update(dt);
            if (!c.collected && c.overlaps(player)) {
                c.collected = true;
                player.addCoin();
                particles.emit(c.cx, c.cy, { color: '#ffd700', count: 8, speed: 100, life: 0.5 });
                particles.addFloatText(c.cx, c.y, '+10', '#ffd700', 14);
            }
        }

        // Power-ups
        for (const p of powerups) {
            p.update(dt);
            if (!p.collected && p.overlaps(player)) {
                p.collected = true;
                Audio.SFX.powerup();
                particles.emitStars(p.cx, p.cy);
                if (p.kind === 'heal') {
                    player.heal(30);
                    particles.addFloatText(p.cx, p.y, '+30 HP', '#00ff8c', 16);
                } else if (p.kind === 'boost') {
                    player.speed = 240;
                    player.attackPower = 40;
                    setTimeout(() => { if (player) { player.speed = 180; player.attackPower = 25; } }, 8000);
                    particles.addFloatText(p.cx, p.y, 'BOOST!', '#ff00aa', 16);
                } else if (p.kind === 'key') {
                    portal.locked = false;
                    particles.addFloatText(p.cx, p.y, 'CHAVE!', '#ffd700', 16);
                }
            }
        }

        // Portal
        portal.update(dt);
        if (!portal.locked && player.x + player.w > portal.x && player.y + player.h > portal.y &&
            player.y < portal.y + portal.h && player.x < portal.x + portal.w) {
            Audio.SFX.door();
            totalScore = player.score;
            state = 'levelcomplete';
            UI.showLevelComplete(levelData, player, levelTime);
        }

        // Particles
        particles.update(dt);

        // Player death
        if (player.hp <= 0) {
            state = 'gameover';
            Audio.stopMusic();
            setTimeout(() => UI.showGameOver(levelIdx), 1200);
        }

        // HUD
        UI.updateHUD(player, levelIdx);
    }

    // ── Draw ──────────────────────────────────────
    function _draw() {
        if (!levelData || !cam || !player || !W || !H) return;
        ctx.save();
        ctx.clearRect(0, 0, W, H);

        // ── Background ───────────────────────────────
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, levelData.bgTop);
        bgGrad.addColorStop(1, levelData.bgBottom);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Cyberpunk grid
        ctx.strokeStyle = 'rgba(0,245,255,0.05)';
        ctx.lineWidth = 1;
        const gs = 64;
        const ox = (cam.x * 0.4) % gs;
        const oy = (cam.y * 0.4) % gs;
        for (let x = -ox; x < W; x += gs) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = -oy; y < H; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

        // City silhouette (parallax 0.3x)
        const bXOff = (cam.x * 0.3) % levelData.width;
        ctx.fillStyle = 'rgba(5,5,15,0.85)';
        for (let i = 0; i < 22; i++) {
            let bx = ((i * 137 + levelData.id * 53) % levelData.width) - bXOff;
            bx = ((bx % W) + W * 2) % W;
            const bw2 = 32 + (i * 23) % 60;
            const bh = 55 + (i * 41) % 160;
            ctx.fillRect(bx, H - bh, bw2, bh);
        }
        // window glow dots
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = levelData.accentColor;
        for (let i = 0; i < 30; i++) {
            let wx = ((i * 97 + levelData.id * 70) % levelData.width - bXOff + W * 3) % W;
            const wyBase = H - 55 - (i * 43) % 140;
            if (wyBase > 0) ctx.fillRect(wx, wyBase, 4, 4);
        }
        ctx.globalAlpha = 1;
        ctx.restore();

        // ── World space ───────────────────────────────
        cam.applyTransform(ctx);

        // Platforms
        for (const p of platforms) {
            if (p.x + p.w < cam.x - 60 || p.x > cam.x + W + 60) continue;
            ctx.fillStyle = p.color || '#121830';
            ctx.fillRect(p.x, p.y, p.w, p.h);
            // Neon top edge
            ctx.save();
            ctx.shadowColor = levelData.accentColor;
            ctx.shadowBlur = 8;
            ctx.strokeStyle = levelData.accentColor;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.w, p.y);
            ctx.stroke();
            ctx.restore();
        }

        // Portal
        if (portal) portal.draw(ctx);
        // Coins
        coins.forEach(c => c.draw(ctx));
        // Power-ups
        powerups.forEach(p => p.draw(ctx));
        // Enemies
        enemies.forEach(e => e.draw(ctx));
        // Particles
        if (particles) particles.draw(ctx);
        // Projectiles
        projectiles.forEach(pr => pr.draw(ctx));
        // Player
        player.draw(ctx);

        cam.restore(ctx);

        // ── Screen overlays ───────────────────────────
        // Boss HP bar
        const boss = enemies.find(e => e.type === 'boss' && !e.dead);
        if (boss) {
            const bw = W * 0.5, bx = W / 2 - W * 0.25, by = H - 36;
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            ctx.fillRect(bx - 2, by - 2, bw + 4, 18);
            ctx.fillStyle = '#ffd700';
            ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 10;
            ctx.fillRect(bx, by, bw * (boss.hp / boss.maxHp), 14);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#ffd700';
            ctx.font = 'bold 10px Orbitron, monospace';
            ctx.textAlign = 'center';
            ctx.fillText('BOSS — INIMIGO DO FUNIL', W / 2, by - 6);
            ctx.textAlign = 'left';
        }
        // Low HP vignette
        if (player.hp < 30) {
            ctx.globalAlpha = 0.08 + Math.abs(Math.sin(Date.now() / 200)) * 0.1;
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(0, 0, W, H);
            ctx.globalAlpha = 1;
        }
        // Stage intro flash
        if (levelTime < 2.5) {
            const fade = Math.max(0, (2.5 - levelTime) / 2.5);
            ctx.globalAlpha = fade * 0.85;
            ctx.fillStyle = '#000011';
            ctx.fillRect(0, 0, W, H);
            ctx.globalAlpha = Math.min(1, fade * 1.8);
            ctx.shadowColor = levelData.accentColor;
            ctx.shadowBlur = 40;
            ctx.fillStyle = levelData.accentColor;
            ctx.font = `bold ${Math.min(W * 0.06, 54)}px Orbitron, monospace`;
            ctx.textAlign = 'center';
            ctx.fillText(`${levelData.id}. ${levelData.name}`, W / 2, H / 2 - 24);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#c8d8e8';
            ctx.font = `${Math.min(W * 0.025, 22)}px Rajdhani, sans-serif`;
            ctx.fillText(levelData.namePT, W / 2, H / 2 + 22);
            ctx.textAlign = 'left';
            ctx.globalAlpha = 1;
        }
    }

    // Start loop even if in menu (for background effect)
    document.addEventListener('DOMContentLoaded', () => {
        resize();
    });

    return { start, nextLevel, retry, goToStart, resume };
})();

