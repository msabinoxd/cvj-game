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
            if (levelData.id === 1) {
                UI.showDiagnostic(levelData, player);
            } else {
                UI.showLevelComplete(levelData, player, levelTime);
            }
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

        // ── Rich Cyberpunk Background ─────────────────────────
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, levelData.bgTop);
        bgGrad.addColorStop(1, levelData.bgBottom);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        const accent = levelData.accentColor || '#00f5ff';

        // 1. Far Backdrop (Stars / Digital Rain)
        ctx.fillStyle = accent;
        for (let i = 0; i < 40; i++) {
            const sx = ((i * 137 + levelData.id * 17) - cam.x * 0.05) % W;
            const px = sx < 0 ? sx + W : sx;
            const py = (i * 93 + levelData.id * 11) % (H * 0.7);
            ctx.globalAlpha = 0.1 + (i % 3) * 0.1;
            ctx.fillRect(px, py, i % 2 ? 1 : 2, i % 2 ? 2 : 1);
        }

        // 2. Far Cyber-Mountains (Parallax 0.1)
        const p1x = (cam.x * 0.1) % W;
        ctx.fillStyle = '#050a14';
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W + 100; x += 100) {
            const worldX = x + p1x;
            const peak = H * 0.5 + Math.sin(worldX * 0.01 + levelData.id) * 80 + Math.cos(worldX * 0.03) * 40;
            ctx.lineTo(x, peak);
        }
        ctx.lineTo(W + 100, H);
        ctx.fill();

        // 3. Mid Cityscape (Parallax 0.3)
        const p3x = (cam.x * 0.3) % W;
        ctx.fillStyle = '#0a1020';
        for (let i = 0; i < 30; i++) {
            const bxBase = (i * 115 + levelData.id * 33);
            let bx = (bxBase - p3x) % W;
            if (bx < -200) bx += W + 200;
            const bw = 40 + (bxBase % 80);
            const bh = 100 + (bxBase % 250);
            ctx.fillRect(bx, H - bh, bw, bh);

            // Tower lights
            if (i % 2 === 0) {
                ctx.fillStyle = accent; ctx.globalAlpha = 0.15;
                const rows = Math.floor(bh / 20);
                for (let r = 1; r < rows; r++) {
                    ctx.fillRect(bx + 10, H - bh + r * 20, bw - 20, 2);
                }
                ctx.globalAlpha = 1; ctx.fillStyle = '#0a1020';
            }
            // Antenna
            if (i % 3 === 0) {
                ctx.fillStyle = '#050810';
                ctx.fillRect(bx + bw / 2 - 1, H - bh - 40, 2, 40);
                ctx.fillStyle = '#ff0055'; ctx.shadowBlur = 10; ctx.shadowColor = '#ff0055';
                ctx.fillRect(bx + bw / 2 - 2, H - bh - 40, 4, 4);
                ctx.shadowBlur = 0; ctx.fillStyle = '#0a1020';
            }
        }

        // 4. Near Slums / Details (Parallax 0.6)
        const p6x = (cam.x * 0.6) % W;
        ctx.fillStyle = '#0e162b';
        for (let i = 0; i < 40; i++) {
            const bxBase = (i * 85 + levelData.id * 97);
            let bx = (bxBase - p6x) % W;
            if (bx < -100) bx += W + 100;
            const bw = 30 + (bxBase % 50);
            const bh = 40 + (bxBase % 120);
            ctx.fillRect(bx, H - bh, bw, bh);

            // Neon Signs on near buildings
            if (i % 4 === 0) {
                const signColor = i % 8 === 0 ? '#ff00aa' : accent;
                ctx.fillStyle = signColor; ctx.shadowBlur = 15; ctx.shadowColor = signColor;
                ctx.fillRect(bx - 5, H - bh + 10, 5, 30 + (bxBase % 20));
                ctx.shadowBlur = 0; ctx.fillStyle = '#0e162b';
            }
        }

        // 5. Ground Fog / Mist
        const fogGrad = ctx.createLinearGradient(0, H - 150, 0, H);
        fogGrad.addColorStop(0, 'rgba(0,0,0,0)');
        const cVal = parseInt(accent.slice(1, 3), 16); // rudimentary hex parse for darker fog
        fogGrad.addColorStop(1, `rgba(${cVal}, 10, 40, 0.4)`);
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, H - 150, W, 150);


        // ── World space ───────────────────────────────
        cam.applyTransform(ctx);

        // Props (Decorations behind platforms)
        if (levelData.props) {
            for (const pr of levelData.props) {
                if (pr.x + 200 < cam.x || pr.x > cam.x + W) continue; // cull
                _drawProp(ctx, pr, levelData.accentColor);
            }
        }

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
        // Props
        if (levelData.props) {
            for (const pr of levelData.props) {
                if (pr.x + 200 < cam.x || pr.x > cam.x + W) continue;
                _drawProp(ctx, pr, levelData.accentColor);
            }
        }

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

    // ── Prop Render Helpers ───────────────────────
    function _drawProp(ctx, pr, accent) {
        ctx.save();
        ctx.translate(pr.x, pr.y);

        switch (pr.type) {
            case 'billboard':
                ctx.fillStyle = '#0a1020'; ctx.fillRect(-8, 0, 16, 150);
                ctx.fillStyle = '#050810'; ctx.fillRect(-80, -90, 160, 90);
                ctx.strokeStyle = '#112233'; ctx.lineWidth = 4; ctx.strokeRect(-80, -90, 160, 90);
                ctx.fillStyle = pr.color || accent; ctx.shadowBlur = 20; ctx.shadowColor = ctx.fillStyle;
                ctx.fillRect(-75, -85, 150, 80);
                ctx.shadowBlur = 0; ctx.fillStyle = '#000'; ctx.font = 'bold 24px monospace'; ctx.textAlign = 'center';
                ctx.fillText(pr.text || 'AWARE', 0, -40);
                break;

            case 'wire':
                ctx.strokeStyle = '#050810'; ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.quadraticCurveTo(pr.w / 2, pr.drop || 50, pr.w, 0);
                ctx.stroke();
                if (Math.random() < 0.05) {
                    ctx.fillStyle = '#ffaa00'; ctx.shadowBlur = 10; ctx.shadowColor = '#ffaa00';
                    ctx.beginPath(); ctx.arc(pr.w / 2, pr.drop || 50, 3, 0, Math.PI * 2); ctx.fill();
                }
                break;

            case 'trash':
                ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect(-20, -40, 40, 40, 4); ctx.fill();
                ctx.fillStyle = '#222'; ctx.fillRect(-22, -40, 44, 6);
                ctx.fillStyle = accent; ctx.globalAlpha = 0.5; ctx.fillRect(-10, -20, 20, 2);
                break;

            case 'lamp':
                ctx.fillStyle = '#112233'; ctx.fillRect(-4, -120, 8, 120);
                ctx.fillRect(-15, -125, 30, 8);
                const lColor = pr.color || accent;
                ctx.fillStyle = lColor; ctx.shadowBlur = 30; ctx.shadowColor = lColor;
                ctx.beginPath(); ctx.arc(0, -117, 6, 0, Math.PI); ctx.fill();
                const grad = ctx.createLinearGradient(0, -110, 0, 0);
                grad.addColorStop(0, lColor); grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad; ctx.globalAlpha = 0.15; ctx.shadowBlur = 0;
                ctx.beginPath(); ctx.moveTo(-6, -117); ctx.lineTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(6, -117); ctx.fill();
                break;
        }
        ctx.restore();
    }

    // Start loop even if in menu (for background effect)
    document.addEventListener('DOMContentLoaded', () => {
        resize();
    });

    return { start, nextLevel, retry, goToStart, resume };
})();

