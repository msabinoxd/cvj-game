/* ═══════════════════════════════════════════════
   CVJ GAME — ENEMY.JS
   Inimigos procedurais por tipo de fase CVJ
═══════════════════════════════════════════════ */
class Enemy {
    /**
     * type: 'bat' | 'bot' | 'spam' | 'objection' | 'rival' | 'doubt' | 'boss'
     */
    constructor(x, y, type = 'bat', patrolRange = 150) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.patrolRange = patrolRange;
        this.startX = x;

        // Dimensions per type
        const dims = {
            bat: { w: 28, h: 22 },
            bot: { w: 30, h: 38 },
            spam: { w: 24, h: 32 },
            objection: { w: 36, h: 40 },
            rival: { w: 30, h: 44 },
            doubt: { w: 26, h: 36 },
            boss: { w: 60, h: 70 },
        };
        const d = dims[type] || { w: 30, h: 36 };
        this.w = d.w;
        this.h = d.h;

        this.vx = type === 'bat' ? 0 : -60;
        this.vy = 0;
        this.onGround = false;
        this.facing = -1;

        // HP per type
        const hpMap = { bat: 20, bot: 40, spam: 30, objection: 50, rival: 60, doubt: 45, boss: 250 };
        this.maxHp = hpMap[type] || 40;
        this.hp = this.maxHp;

        // Damage dealt
        const dmgMap = { bat: 8, bot: 12, spam: 8, objection: 15, rival: 18, doubt: 12, boss: 25 };
        this.damage = dmgMap[type] || 10;

        // Speed
        const spMap = { bat: 80, bot: 55, spam: 70, objection: 45, rival: 75, doubt: 60, boss: 50 };
        this.speed = spMap[type] || 60;

        this.state = 'patrol'; // patrol | chase | attack | hurt | dead
        this.animFrame = 0;
        this.animTimer = 0;
        this.hurtTimer = 0;
        this.attackTimer = 0;
        this.attackCooldown = 0;
        this.dead = false;
        this.deathTimer = 0;

        // Bat floats
        this.floatOffset = Math.random() * Math.PI * 2;
        this.floatAmp = type === 'bat' ? 40 : 0;

        // Score value
        const scoreMap = { bat: 15, bot: 25, spam: 20, objection: 30, rival: 35, doubt: 28, boss: 150 };
        this.scoreValue = scoreMap[type] || 20;
    }

    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(dt, player, platforms) {
        if (this.dead) {
            this.deathTimer += dt;
            return;
        }

        // Timers
        if (this.hurtTimer > 0) this.hurtTimer -= dt;
        if (this.attackCooldown > 0) this.attackCooldown -= dt;

        const dx = player.cx - this.cx;
        const dy = player.cy - this.cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const detectRange = this.type === 'boss' ? 500 : 200;

        // ── Bat: fly patrol ─────────────────────────
        if (this.type === 'bat') {
            this.floatOffset += dt * 2;
            this.y += Math.sin(this.floatOffset) * this.floatAmp * dt;
            this.x += this.facing * this.speed * dt;
            if (this.x > this.startX + this.patrolRange) this.facing = -1;
            if (this.x < this.startX - this.patrolRange) this.facing = 1;
            // chase
            if (dist < detectRange) {
                this.x += (dx / dist) * this.speed * dt;
                this.y += (dy / dist) * this.speed * 0.5 * dt;
            }
        } else {
            // Gravity for ground enemies
            this.vy += 900 * dt;
            if (this.vy > 600) this.vy = 600;
            this.y += this.vy * dt;
            this.onGround = false;
            for (const p of platforms) {
                if (this._overlaps(p)) {
                    if (this.vy > 0) {
                        this.y = p.y - this.h;
                        this.vy = 0;
                        this.onGround = true;
                    }
                }
            }

            // Patrol or chase
            if (dist < detectRange && this.hurtTimer <= 0) {
                // Chase player
                this.facing = dx > 0 ? 1 : -1;
                this.vx = this.facing * this.speed;
                this.state = 'chase';
            } else {
                // Patrol
                this.vx = this.facing * (this.speed * 0.5);
                if (this.x > this.startX + this.patrolRange) this.facing = -1;
                if (this.x < this.startX - this.patrolRange) this.facing = 1;
                this.state = 'patrol';
            }
            this.x += this.vx * dt;
        }

        // Animate
        this.animTimer += dt;
        if (this.animTimer >= 0.12) { this.animTimer = 0; this.animFrame = (this.animFrame + 1) % 4; }
    }

    _overlaps(b) {
        return this.x < b.x + b.w && this.x + this.w > b.x &&
            this.y < b.y + b.h && this.y + this.h > b.y;
    }

    takeDamage(amount) {
        this.hp -= amount;
        this.hurtTimer = 0.25;
        if (this.hp <= 0) {
            this.dead = true;
            Audio.SFX.enemyDie();
        }
    }

    draw(ctx) {
        const { x, y, w, h, type, state, animFrame, hurtTimer, dead, deathTimer } = this;

        if (dead) {
            // Death dissolve
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - deathTimer * 3);
            ctx.fillStyle = this._mainColor();
            ctx.shadowColor = this._mainColor();
            ctx.shadowBlur = 20 * (1 - deathTimer * 3);
            ctx.fillRect(x + deathTimer * 10, y + deathTimer * 10, w - deathTimer * 20, h - deathTimer * 20);
            ctx.restore();
            return;
        }

        ctx.save();

        // Hurt flash
        if (hurtTimer > 0 && Math.floor(hurtTimer * 12) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        ctx.translate(x + w / 2, y + h / 2);
        ctx.scale(this.facing, 1);
        ctx.translate(-w / 2, -h / 2);

        ctx.shadowColor = this._mainColor();
        ctx.shadowBlur = 8;

        switch (type) {
            case 'bat': this._drawBat(ctx, w, h, animFrame); break;
            case 'boss': this._drawBoss(ctx, w, h, animFrame); break;
            default: this._drawRobot(ctx, w, h, animFrame); break;
        }

        ctx.restore();

        // HP bar
        if (this.hp < this.maxHp && !dead) {
            const bw = w + 10;
            const bx = x - 5;
            const by = y - 10;
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(bx, by, bw, 4);
            ctx.fillStyle = type === 'boss' ? '#ffd700' : '#ff2244';
            ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), 4);
        }
    }

    _mainColor() {
        const c = {
            bat: '#9d00ff', bot: '#ff2244', spam: '#ff6600', objection: '#ffaa00',
            rival: '#ff00aa', doubt: '#6600ff', boss: '#ffd700'
        };
        return c[this.type] || '#ff2244';
    }

    _drawBat(ctx, w, h, frame) {
        const wingFlap = Math.sin(frame * Math.PI * 0.5) * 6;
        // Body
        ctx.fillStyle = '#3a006f';
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, w * 0.28, h * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wings
        ctx.fillStyle = '#9d00ff';
        ctx.beginPath();
        ctx.moveTo(w / 2, h * 0.4);
        ctx.lineTo(-w * 0.5, h * 0.2 - wingFlap);
        ctx.lineTo(0, h * 0.6 - wingFlap / 2);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w / 2, h * 0.4);
        ctx.lineTo(w * 1.5, h * 0.2 - wingFlap);
        ctx.lineTo(w, h * 0.6 - wingFlap / 2);
        ctx.closePath(); ctx.fill();
        // Eyes
        ctx.fillStyle = '#ff00aa';
        ctx.shadowColor = '#ff00aa'; ctx.shadowBlur = 8;
        ctx.fillRect(w * 0.3, h * 0.3, 5, 4);
        ctx.fillRect(w * 0.6, h * 0.3, 5, 4);
    }

    _drawRobot(ctx, w, h, frame) {
        const color = this._mainColor();
        const bob = Math.sin(frame * Math.PI * 0.5) * 2;
        // Legs
        ctx.fillStyle = '#1a0030';
        ctx.fillRect(4, h * 0.6 + bob, 9, h * 0.4);
        ctx.fillRect(w - 13, h * 0.6 + bob, 9, h * 0.4);
        // Boots
        ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 6;
        ctx.fillRect(3, h * 0.92 + bob, 11, 5);
        ctx.fillRect(w - 14, h * 0.92 + bob, 11, 5);
        // Body
        ctx.fillStyle = '#12001a'; ctx.shadowBlur = 0;
        ctx.fillRect(2, h * 0.26 + bob, w - 4, h * 0.36);
        ctx.fillStyle = color; ctx.shadowBlur = 8;
        ctx.fillRect(6, h * 0.32 + bob, w - 12, h * 0.1);
        // Arms
        ctx.fillStyle = '#1a0030'; ctx.shadowBlur = 0;
        ctx.fillRect(-7, h * 0.28 + bob, 8, h * 0.28);
        ctx.fillRect(w - 1, h * 0.28 + bob, 8, h * 0.28);
        // Head
        ctx.fillStyle = '#0c0018';
        ctx.fillRect(3, bob, w - 6, h * 0.28);
        // Eye
        ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 12;
        ctx.fillRect(6, h * 0.08 + bob, w - 12, h * 0.1);
        // Type label
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.font = `bold 7px monospace`;
        ctx.textAlign = 'center';
        const label = { bot: 'BOT', spam: 'SPAM', objection: 'OBJEÇÃO', rival: 'rival', doubt: 'DÚVIDA' };
        ctx.fillText(label[this.type] || '??', w / 2, h * 0.24 + bob);
        ctx.textAlign = 'left';
    }

    _drawBoss(ctx, w, h, frame) {
        const bob = Math.sin(frame * Math.PI * 0.3) * 3;
        // Main body — imposing dark tower
        ctx.fillStyle = '#0a0000';
        ctx.fillRect(4, h * 0.15 + bob, w - 8, h * 0.85);
        // Armor plates
        ctx.fillStyle = '#ffd700'; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 15;
        ctx.fillRect(4, h * 0.15 + bob, w - 8, 4);
        ctx.fillRect(4, h * 0.5 + bob, w - 8, 4);
        ctx.fillRect(4, h * 0.75 + bob, w - 8, 4);
        // Chest glow
        ctx.fillStyle = 'rgba(255,215,0,0.2)';
        ctx.fillRect(10, h * 0.3 + bob, w - 20, h * 0.2);
        // Head
        ctx.fillStyle = '#1a0000'; ctx.shadowBlur = 0;
        ctx.fillRect(6, bob, w - 12, h * 0.18);
        // Eyes
        ctx.fillStyle = '#ff0000'; ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 16;
        ctx.fillRect(10, h * 0.04 + bob, 12, 8);
        ctx.fillRect(w - 22, h * 0.04 + bob, 12, 8);
        // Crown spikes
        ctx.fillStyle = '#ffd700'; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 10;
        for (let i = 0; i < 5; i++) {
            const sx = 6 + i * (w - 12) / 4;
            ctx.beginPath();
            ctx.moveTo(sx, bob);
            ctx.lineTo(sx + 5, bob - 14 - (i % 2) * 6);
            ctx.lineTo(sx + 10, bob);
            ctx.closePath(); ctx.fill();
        }
        // Label
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BOSS', w / 2, h * 0.48 + bob);
        ctx.textAlign = 'left';
    }
}
