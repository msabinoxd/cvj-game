/* ═══════════════════════════════════════════════
   CVJ GAME — UI.JS
   HUD updates, dialogue system, screen transitions
═══════════════════════════════════════════════ */
const UI = (() => {
    // ── HUD Elements ────────────────────────────
    const hpBar = document.getElementById('hp-bar');
    const hpText = document.getElementById('hp-text');
    const stageNum = document.getElementById('hud-stage-num');
    const stageName = document.getElementById('hud-stage-name');
    const scoreEl = document.getElementById('hud-score');
    const coinsEl = document.getElementById('hud-coins');
    const dots = document.querySelectorAll('.cvj-dots .dot');

    function updateHUD(player, levelIdx) {
        const pct = (player.hp / player.maxHp) * 100;
        hpBar.style.width = pct + '%';
        hpBar.style.background = pct > 60
            ? 'linear-gradient(90deg,#00ff8c,#00cc6a)'
            : pct > 30
                ? 'linear-gradient(90deg,#ffaa00,#ff6600)'
                : 'linear-gradient(90deg,#ff2244,#aa0022)';
        hpText.textContent = player.hp;

        const lvl = LEVELS[levelIdx];
        if (lvl) {
            stageNum.textContent = lvl.id;
            stageName.textContent = lvl.name;
        }
        scoreEl.textContent = player.score;
        coinsEl.textContent = player.coins;

        // Dots
        dots.forEach((d, i) => {
            d.classList.remove('done', 'active');
            if (i < levelIdx) d.classList.add('done');
            else if (i === levelIdx) d.classList.add('active');
        });
    }

    // ── Dialogue System ──────────────────────────
    const dialogueBox = document.getElementById('dialogue-box');
    const dlgSpeaker = dialogueBox.querySelector('.dialogue-speaker');
    const dlgText = dialogueBox.querySelector('.dialogue-text');
    let dlgQueue = [];
    let dlgActive = false;
    let typeTimer = 0;
    let typeIdx = 0;
    let typeTarget = '';
    let onDlgDone = null;

    function showDialogue(lines, speaker = 'GUIA DO SISTEMA', onDone = null) {
        dlgQueue = [...lines];
        dlgActive = true;
        onDlgDone = onDone;
        _nextLine();
    }

    function _nextLine() {
        if (dlgQueue.length === 0) {
            _closeDialogue();
            return;
        }
        const line = dlgQueue.shift();
        dlgSpeaker.textContent = 'GUIA DO SISTEMA';
        dlgText.textContent = '';
        typeTarget = line;
        typeIdx = 0;
        typeTimer = 0;
        dialogueBox.classList.remove('hidden');
    }

    function _closeDialogue() {
        dlgActive = false;
        dialogueBox.classList.add('hidden');
        if (onDlgDone) { onDlgDone(); onDlgDone = null; }
    }

    function updateDialogue(dt) {
        if (!dlgActive) return;
        typeTimer += dt;
        if (typeTimer >= 0.025 && typeIdx < typeTarget.length) {
            typeTimer = 0;
            typeIdx++;
            dlgText.textContent = typeTarget.slice(0, typeIdx);
        }
    }

    function advanceDialogue() {
        if (!dlgActive) return false;
        if (typeIdx < typeTarget.length) {
            // Skip to end of current line instantly
            typeIdx = typeTarget.length;
            dlgText.textContent = typeTarget;
            return true;
        } else {
            _nextLine();
            // Returns false when the queue is empty and dialogue closed
            return dlgActive;
        }
    }

    function isDialogueActive() { return dlgActive; }

    // ── Screen transitions ─────────────────────
    function showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => {
            s.classList.toggle('active', s.id === id);
            if (s.id === id) s.style.display = 'flex';
            else s.style.display = 'none';
        });
    }

    // ── Level Complete screen ──────────────────
    function showLevelComplete(level, player, timeElapsed) {
        document.getElementById('lc-icon').textContent = String(level.id).padStart(2, '0');
        document.getElementById('lc-title').textContent = `${level.name} — ${level.namePT}`;
        document.getElementById('lc-lesson').textContent = level.tip;
        document.getElementById('lc-score').textContent = player.score;
        document.getElementById('lc-coins').textContent = player.coins;
        document.getElementById('lc-time').textContent = Math.round(timeElapsed) + 's';
        showScreen('screen-level');
        Audio.SFX.levelUp();
    }

    // ── Diagnostic (MVP FASE 1) ─────────────────
    function showDiagnostic(level, player) {
        document.getElementById('diag-coins').textContent = player.coins;
        showScreen('screen-diagnostic');
        Audio.SFX.levelUp();
    }

    // ── Game Over screen ───────────────────────
    const GO_TIPS = [
        'Dica: Pule sobre os inimigos para evitar dano.',
        'Dica: Power-ups verdes restauram seu HP.',
        'Dica: Pressione Z para atacar e manter distância.',
        'Dica: Use o duplo-pulo para alcançar plataformas altas.',
        'Dica: Derrote inimigos antes de avançar.',
    ];
    function showGameOver(levelIdx) {
        document.getElementById('go-tip').textContent =
            GO_TIPS[Math.floor(Math.random() * GO_TIPS.length)];
        showScreen('screen-gameover');
    }

    // ── Win screen ─────────────────────────────
    function showWin(totalScore) {
        document.getElementById('win-score-val').textContent = totalScore;
        showScreen('screen-win');
        Audio.SFX.levelUp();
        setTimeout(() => Audio.SFX.levelUp(), 600);
    }

    // ── Pause overlay ──────────────────────────
    const pauseOverlay = document.getElementById('pause-overlay');
    function showPause(v) { pauseOverlay.classList.toggle('hidden', !v); }

    // ── Background city decorations ────────────────
    function drawCityBg(ctx, level, camX, canvasW, canvasH) {
        const color = level.accentColor;
        // Buildings silhouette
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        const bldSeed = level.id * 7;
        for (let i = 0; i < 30; i++) {
            const bx = ((i * 137 + bldSeed) % level.width) - (camX * 0.3) % level.width;
            const bh = 80 + ((i * 53 + bldSeed) % 150);
            const bw = 30 + (i * 23) % 50;
            ctx.fillRect(bx % canvasW, canvasH - 80 - bh, bw, bh);
        }
        // Window lights
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.15;
        for (let i = 0; i < 40; i++) {
            const wx = ((i * 97 + bldSeed) % level.width) - (camX * 0.3) % level.width;
            const wy = canvasH - 80 - ((i * 43 + bldSeed) % 150) + (i * 19) % 60;
            ctx.fillRect(wx % canvasW, wy, 4, 4);
        }
        ctx.globalAlpha = 1;

        // Neon horizon glow
        const grad = ctx.createLinearGradient(0, canvasH - 80, 0, canvasH - 160);
        grad.addColorStop(0, color.replace(')', ',0.12)').replace('rgb', 'rgba').replace('#', 'rgba(') + '0.12)');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;

        // Simple glow line at horizon
        ctx.shadowColor = color;
        ctx.shadowBlur = 20;
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, canvasH - 80);
        ctx.lineTo(canvasW, canvasH - 80);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.restore();
    }

    return {
        updateHUD,
        showScreen,
        showLevelComplete,
        showDiagnostic,
        showGameOver,
        showWin,
        showPause,
        showDialogue,
        updateDialogue,
        advanceDialogue,
        isDialogueActive,
        drawCityBg,
    };
})();
