/* ═══════════════════════════════════════════════
   CVJ GAME — PARTICLES.JS
   Partículas, moedas, power-ups, textos flutuantes
═══════════════════════════════════════════════ */

class ParticleSystem {
    constructor() {
        this.particles = [];
        this.floatTexts = [];
    }

    emit(x, y, { color = '#00f5ff', count = 6, speed = 80, life = 0.6, size = 3, gravity = 0 } = {}) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = speed * (0.5 + Math.random() * 0.5);
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                life, maxLife: life,
                size: size * (0.5 + Math.random() * 0.5),
                color,
                gravity
            });
        }
    }

    emitExplosion(x, y, color = '#ff2244') {
        this.emit(x, y, { color, count: 18, speed: 150, life: 0.8, size: 4, gravity: 200 });
        this.emit(x, y, { color: '#ffffff', count: 8, speed: 80, life: 0.4, size: 2 });
    }

    emitStars(x, y) {
        const colors = ['#ffd700', '#00f5ff', '#ff00aa', '#ffffff'];
        colors.forEach(c => this.emit(x, y, { color: c, count: 5, speed: 120, life: 1, size: 3 }));
    }

    addFloatText(x, y, text, color = '#ffd700', size = 16) {
        this.floatTexts.push({ x, y, text, color, size, alpha: 1, vy: -60, life: 1.2, maxLife: 1.2 });
    }

    update(dt) {
        this.particles = this.particles.filter(p => {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += p.gravity * dt;
            p.life -= dt;
            return p.life > 0;
        });

        this.floatTexts = this.floatTexts.filter(t => {
            t.y += t.vy * dt;
            t.vy *= 0.92;
            t.life -= dt;
            t.alpha = t.life / t.maxLife;
            return t.life > 0;
        });
    }

    draw(ctx) {
        for (const p of this.particles) {
            const alpha = p.life / p.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = p.size * 2;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
            ctx.restore();
        }
        for (const t of this.floatTexts) {
            ctx.save();
            ctx.globalAlpha = t.alpha;
            ctx.font = `bold ${t.size}px Orbitron, monospace`;
            ctx.fillStyle = t.color;
            ctx.shadowColor = t.color;
            ctx.shadowBlur = 10;
            ctx.textAlign = 'center';
            ctx.fillText(t.text, t.x, t.y);
            ctx.restore();
        }
        ctx.textAlign = 'left';
    }
}

// ── Coin ─────────────────────────────────────────
class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 18;
        this.h = 18;
        this.collected = false;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.timer = 0;
    }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(dt) { this.timer += dt; }

    draw(ctx) {
        if (this.collected) return;
        const bob = Math.sin(this.timer * 3 + this.bobOffset) * 3;
        ctx.save();
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.ellipse(this.cx, this.cy + bob, 7, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffea80';
        ctx.fillRect(this.cx - 2, this.cy + bob - 5, 4, 10);
        ctx.restore();
    }

    overlaps(player) {
        return player.x < this.x + this.w && player.x + player.w > this.x &&
            player.y < this.y + this.h && player.y + player.h > this.y;
    }
}

// ── PowerUp ──────────────────────────────────────
class PowerUp {
    constructor(x, y, kind = 'heal') {
        this.x = x;
        this.y = y;
        this.w = 24;
        this.h = 24;
        this.kind = kind; // 'heal' | 'boost' | 'key'
        this.collected = false;
        this.timer = 0;
        const icons = { heal: '❤', boost: '⚡', key: '🔑' };
        const colors = { heal: '#00ff8c', boost: '#ff00aa', key: '#ffd700' };
        this.icon = icons[kind] || '★';
        this.color = colors[kind] || '#00f5ff';
    }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(dt) { this.timer += dt; }

    draw(ctx) {
        if (this.collected) return;
        const bob = Math.sin(this.timer * 4) * 4;
        ctx.save();
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 16;
        // Background orb
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.15 + 0.1 * Math.sin(this.timer * 5);
        ctx.beginPath();
        ctx.arc(this.cx, this.cy + bob, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Icon
        ctx.font = '16px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, this.cx, this.cy + bob);
        ctx.restore();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }

    overlaps(player) {
        return player.x < this.x + this.w && player.x + player.w > this.x &&
            player.y < this.y + this.h && player.y + player.h > this.y;
    }
}

// ── Portal (goal door) ────────────────────────────
class Portal {
    constructor(x, y, locked = false) {
        this.x = x;
        this.y = y;
        this.w = 40;
        this.h = 64;
        this.locked = locked;
        this.timer = 0;
        this.active = false; // becomes true when all enemies dead / puzzle solved
    }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(dt) { this.timer += dt; }

    draw(ctx) {
        const { x, y, w, h, locked, timer } = this;
        const pulse = Math.sin(timer * 3);
        ctx.save();
        // Frame
        ctx.fillStyle = '#0a0e1a';
        ctx.strokeStyle = locked ? '#444' : '#00f5ff';
        ctx.lineWidth = 3;
        ctx.shadowColor = locked ? 'transparent' : '#00f5ff';
        ctx.shadowBlur = 15 + pulse * 5;
        ctx.strokeRect(x, y, w, h);
        // Inner energy
        if (!locked) {
            const grad = ctx.createLinearGradient(x, y, x, y + h);
            grad.addColorStop(0, `rgba(0,245,255,${0.3 + pulse * 0.15})`);
            grad.addColorStop(0.5, `rgba(157,0,255,${0.2 + pulse * 0.1})`);
            grad.addColorStop(1, `rgba(0,245,255,${0.3 + pulse * 0.15})`);
            ctx.fillStyle = grad;
            ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
            // Portal particles
            for (let i = 0; i < 3; i++) {
                const py = y + ((timer * 60 + i * 20) % h);
                ctx.fillStyle = '#00f5ff';
                ctx.globalAlpha = 0.6;
                ctx.fillRect(x + 8 + i * 8, py, 3, 3);
            }
        } else {
            ctx.fillStyle = 'rgba(40,40,80,0.5)';
            ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
            // Lock icon
            ctx.fillStyle = '#555';
            ctx.font = 'bold 20px serif';
            ctx.textAlign = 'center';
            ctx.fillText('🔒', x + w / 2, y + h * 0.6);
            ctx.textAlign = 'left';
        }
        // Label
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.fillStyle = locked ? '#555' : '#00f5ff';
        ctx.font = 'bold 8px Orbitron, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(locked ? 'BLOQUEADO' : 'SAÍDA', x + w / 2, y + h + 12);
        ctx.textAlign = 'left';
        ctx.restore();
    }

    overlaps(player) {
        return !this.locked &&
            player.x < this.x + this.w && player.x + player.w > this.x &&
            player.y < this.y + this.h && player.y + player.h > this.y;
    }
}

// ── Projectile (ranged attack bolt) ──────────────
class Projectile {
    constructor(x, y, facing, power = 15) {
        this.x = x;
        this.y = y;
        this.w = 24;
        this.h = 6;
        this.vx = facing * 660;
        this.facing = facing;
        this.power = power;
        this.alive = true;
        this.timer = 0;
        this.life = 1.4;
        this.trail = [];
    }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(dt) {
        this.trail.unshift({ x: this.x, alpha: 0.5 });
        if (this.trail.length > 6) this.trail.pop();
        this.trail.forEach(t => { t.alpha -= dt * 5; });
        this.x += this.vx * dt;
        this.timer += dt;
        if (this.timer >= this.life) this.alive = false;
    }

    draw(ctx) {
        if (!this.alive) return;
        // Trail
        ctx.save();
        this.trail.forEach((t, i) => {
            ctx.globalAlpha = Math.max(0, t.alpha) * 0.4;
            ctx.fillStyle = '#00f5ff';
            ctx.fillRect(t.x, this.y + 1, this.w - i * 3, this.h - 2);
        });
        ctx.restore();
        // Main bolt
        ctx.save();
        ctx.shadowColor = '#00f5ff';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#00f5ff';
        ctx.fillRect(this.x, this.y, this.w, this.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x + 3, this.y + 1, this.w - 6, this.h - 2);
        ctx.restore();
    }

    overlaps(entity) {
        return this.alive &&
            this.x < entity.x + entity.w && this.x + this.w > entity.x &&
            this.y < entity.y + entity.h && this.y + this.h > entity.y;
    }
}
