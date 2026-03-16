/* ═══════════════════════════════════════════════
   CVJ GAME — ENGINE.JS
   Input, Physics, Camera helpers
═══════════════════════════════════════════════ */

// ── INPUT ───────────────────────────────────────────
const Input = (() => {
    const keys = {};
    const justPressed = {};
    const justReleased = {};

    window.addEventListener('keydown', e => {
        if (!keys[e.code]) justPressed[e.code] = true;
        keys[e.code] = true;
        // prevent scroll on space/arrows
        if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftLeft', 'ShiftRight'].includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', e => {
        justReleased[e.code] = true;
        keys[e.code] = false;
    });

    function flush() {
        for (const k in justPressed) delete justPressed[k];
        for (const k in justReleased) delete justReleased[k];
    }

    // ── Touch Controls Binding ───────────────
    function bindTouch(btnId, code) {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        const press = (e) => {
            e.preventDefault();
            if (!keys[code]) justPressed[code] = true;
            keys[code] = true;
            btn.classList.add('pressed');
        };
        const release = (e) => {
            e.preventDefault();
            justReleased[code] = true;
            keys[code] = false;
            btn.classList.remove('pressed');
        };
        btn.addEventListener('touchstart', press, { passive: false });
        btn.addEventListener('touchend', release, { passive: false });
        btn.addEventListener('touchcancel', release, { passive: false });
    }

    // Bind after DOM is ready
    window.addEventListener('DOMContentLoaded', () => {
        bindTouch('btn-left', 'ArrowLeft');
        bindTouch('btn-right', 'ArrowRight');
        bindTouch('btn-down', 'ArrowDown');
        bindTouch('btn-jump', 'Space');
        bindTouch('btn-attack', 'KeyZ');
        bindTouch('btn-shoot', 'KeyC');
        bindTouch('btn-dash', 'ShiftLeft');
        bindTouch('btn-interact', 'KeyX');
    });

    function down(code) { return !!keys[code]; }
    function pressed(code) { return !!justPressed[code]; }
    function released(code) { return !!justReleased[code]; }

    function isLeft() { return down('ArrowLeft') || down('KeyA'); }
    function isRight() { return down('ArrowRight') || down('KeyD'); }
    function isJump() { return pressed('Space') || pressed('ArrowUp') || pressed('KeyW'); }
    function isAttack() { return pressed('KeyZ'); }
    function isInteract() { return pressed('KeyX'); }
    function isPause() { return pressed('Escape') || pressed('KeyP'); }
    function isShoot() { return pressed('KeyC') || pressed('KeyE'); }
    function isDash() { return pressed('ShiftLeft') || pressed('ShiftRight'); }
    function isDown() { return down('ArrowDown') || down('KeyS'); }

    return { flush, down, pressed, released, isLeft, isRight, isJump, isAttack, isInteract, isPause, isShoot, isDash, isDown };
})();

// ── CAMERA ─────────────────────────────────────────
class Camera {
    constructor(cw, ch) {
        this.x = 0;
        this.y = 0;
        this.cw = cw; // canvas width
        this.ch = ch; // canvas height
        this.lerpFactor = 0.08;
        this.shakeAmt = 0;
        this.shakeDecay = 0.9;
    }

    follow(target, levelWidth, levelHeight) {
        const targetX = target.cx - this.cw / 2;
        const targetY = target.cy - this.ch * 0.55;
        this.x += (targetX - this.x) * this.lerpFactor;
        this.y += (targetY - this.y) * this.lerpFactor;
        // Clamp
        this.x = Math.max(0, Math.min(this.x, levelWidth - this.cw));
        this.y = Math.max(0, Math.min(this.y, levelHeight - this.ch));
    }

    shake(amount) { this.shakeAmt = amount; }

    applyTransform(ctx) {
        const sx = (Math.random() - 0.5) * this.shakeAmt;
        const sy = (Math.random() - 0.5) * this.shakeAmt;
        this.shakeAmt *= this.shakeDecay;
        if (this.shakeAmt < 0.1) this.shakeAmt = 0;
        ctx.save();
        ctx.translate(-Math.round(this.x) + sx, -Math.round(this.y) + sy);
    }

    restore(ctx) { ctx.restore(); }
}

// ── PHYSICS / COLLISION ─────────────────────────────
const Physics = {
    GRAVITY: 900,
    MAX_FALL: 600,

    applyGravity(entity, dt) {
        entity.vy += this.GRAVITY * dt;
        if (entity.vy > this.MAX_FALL) entity.vy = this.MAX_FALL;
    },

    moveX(entity, dt, platforms) {
        entity.x += entity.vx * dt;
        for (const p of platforms) {
            if (!this.overlaps(entity, p)) continue;
            // Require real vertical penetration (>2px) to avoid false hits with floor
            const overlapY = Math.min(entity.y + entity.h, p.y + p.h) - Math.max(entity.y, p.y);
            if (overlapY <= 2) continue;
            if (entity.vx > 0) entity.x = p.x - entity.w;
            else if (entity.vx < 0) entity.x = p.x + p.w;
            entity.vx = 0;
        }
    },

    moveY(entity, dt, platforms) {
        entity.y += entity.vy * dt;
        entity.onGround = false;
        for (const p of platforms) {
            if (!p.solid && entity.vy < 0) continue; // one-way: skip if going up
            if (this.overlaps(entity, p)) {
                if (entity.vy > 0) {
                    entity.y = p.y - entity.h;
                    entity.vy = 0;
                    entity.onGround = true;
                } else if (entity.vy < 0 && p.solid) {
                    entity.y = p.y + p.h;
                    entity.vy = 0;
                }
            }
        }
    },

    overlaps(a, b) {
        return a.x < b.x + b.w &&
            a.x + a.w > b.x &&
            a.y < b.y + b.h &&
            a.y + a.h > b.y;
    },

    // Returns all platforms — safe for small levels (~15 platforms max)
    nearPlatforms(entity, platforms) {
        return platforms;
    }
};

// ── RENDERER UTILS ──────────────────────────────────
const Renderer = {
    // Neon glow rectangle
    neonRect(ctx, x, y, w, h, color, glowSize = 8) {
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = glowSize;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
        ctx.restore();
    },

    // Draw a parallelogram (cyberpunk platform shape)
    hexPlatform(ctx, x, y, w, h, color, skew = 6) {
        ctx.beginPath();
        ctx.moveTo(x + skew, y);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w - skew, y + h);
        ctx.lineTo(x, y + h);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        // top edge glow
        ctx.beginPath();
        ctx.moveTo(x + skew, y);
        ctx.lineTo(x + w, y);
        ctx.strokeStyle = '#00f5ff';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#00f5ff';
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.shadowBlur = 0;
    },

    // Gradient background fill for the full canvas
    drawBackground(ctx, w, h, colorTop, colorBottom) {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, colorTop);
        grad.addColorStop(1, colorBottom);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
    },

    // Grid / city lines effect for cyberpunk bg
    drawGrid(ctx, camX, camY, w, h, color = 'rgba(0,245,255,0.04)') {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        const gridSize = 64;
        const startX = Math.floor((camX) / gridSize) * gridSize - camX;
        const startY = Math.floor((camY) / gridSize) * gridSize - camY;
        for (let x = startX; x < w; x += gridSize) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = startY; y < h; y += gridSize) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        ctx.restore();
    },

    // Simple text with glow
    glowText(ctx, text, x, y, color, size = 14, font = 'Orbitron') {
        ctx.save();
        ctx.font = `bold ${size}px ${font}`;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
        ctx.restore();
    },

    // Floating "+score" text (passed as array of particles)
    floatText(ctx, particles) {
        for (const p of particles) {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.font = `bold ${p.size}px Orbitron, monospace`;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.fillText(p.text, p.x, p.y);
            ctx.restore();
        }
    }
};
