/* ═══════════════════════════════════════════════
   CVJ GAME — ENEMY.JS (Fluid Animation Update)
   Procedural enemies for CVJ stages with smooth
   articulated joints and sinusoidal animation.
═══════════════════════════════════════════════ */
class Enemy {
    /**
     * type: 'bat' | 'bot' | 'spam' | 'objection' | 'rival' | 'doubt' | 'boss'
     */
    constructor(x, y, type = 'bat', patrolRange = 150) {
        this.x = x; this.y = y;
        this.type = type;
        this.patrolRange = patrolRange;
        this.startX = x;

        // Dimensions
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
        this.w = d.w; this.h = d.h;

        this.vx = type === 'bat' ? 0 : -60;
        this.vy = 0;
        this.onGround = false;
        this.facing = -1;

        // Stats
        const hpMap = { bat: 20, bot: 40, spam: 30, objection: 50, rival: 60, doubt: 45, boss: 250 };
        this.maxHp = hpMap[type] || 40;
        this.hp = this.maxHp;

        const dmgMap = { bat: 8, bot: 12, spam: 8, objection: 15, rival: 18, doubt: 12, boss: 25 };
        this.damage = dmgMap[type] || 10;

        const spMap = { bat: 80, bot: 55, spam: 70, objection: 45, rival: 75, doubt: 60, boss: 50 };
        this.speed = spMap[type] || 60;

        this.state = 'patrol';
        this.t = Math.random() * 100; // Continuous animation time offset
        this.hurtTimer = 0;
        this.attackTimer = 0;
        this.attackCooldown = 0;
        this.dead = false;
        this.deathTimer = 0;

        this.floatOffset = Math.random() * Math.PI * 2;
        this.floatAmp = type === 'bat' ? 40 : 0;

        const scoreMap = { bat: 15, bot: 25, spam: 20, objection: 30, rival: 35, doubt: 28, boss: 150 };
        this.scoreValue = scoreMap[type] || 20;
    }

    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(dt, player, platforms) {
        if (this.dead) { this.deathTimer += dt; return; }

        this.t += dt; // Advance smooth animation time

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
            if (dist < detectRange) {
                this.x += (dx / dist) * this.speed * dt;
                this.y += (dy / dist) * this.speed * 0.5 * dt;
            }
        } else {
            // Gravity for ground enemies
            this.vy += 900 * dt;
            if (this.vy > 600) this.vy = 600;
            this.y += this.vy * dt;

            // Attack logic
            if (dist < 40 && this.attackCooldown <= 0) {
                this.attackTimer = 0.3;
                this.attackCooldown = 1.2;
                this.vx = 0;
            }

            // Move X
            let pushX = 0;
            if (this.attackTimer > 0) {
                this.attackTimer -= dt;
                pushX = 0;
            } else if (dist < detectRange && Math.abs(dy) < 100) {
                this.state = 'chase';
                this.facing = dx > 0 ? 1 : -1;
                pushX = this.facing * this.speed * 1.5;
            } else {
                this.state = 'patrol';
                pushX = this.facing * this.speed;
                if (this.x > this.startX + this.patrolRange) this.facing = -1;
                if (this.x < this.startX - this.patrolRange) this.facing = 1;
            }

            this.vx = pushX;
            this.x += this.vx * dt;

            // Simple floor collision (ground enemies only)
            this.onGround = false;
            for (const p of platforms) {
                if (!p.solid) continue;
                if (this._overlaps(p)) {
                    if (this.vy > 0) {
                        const overlapY = (this.y + this.h) - p.y;
                        if (overlapY < 20) {
                            this.y = p.y - this.h;
                            this.vy = 0;
                            this.onGround = true;
                        }
                    }
                }
            }
            // Move inside bounds
            if (this.x < 0) this.x = 0;
            // X collision with walls/platforms
            for (const p of platforms) {
                if (!p.solid) continue;
                if (this._overlaps(p)) {
                    const overlapY = Math.min(this.y + this.h, p.y + p.h) - Math.max(this.y, p.y);
                    if (overlapY > 4) {
                        if (this.vx > 0) this.x = p.x - this.w;
                        else if (this.vx < 0) this.x = p.x + p.w;
                        this.facing *= -1; // turn around
                    }
                }
            }
        }
    }

    _overlaps(p) {
        return this.x < p.x + p.w && this.x + this.w > p.x &&
            this.y < p.y + p.h && this.y + this.h > p.y;
    }

    takeDamage(amount) {
        this.hp -= amount;
        this.hurtTimer = 0.3;
        if (this.hp <= 0 && !this.dead) {
            this.dead = true;
            this.deathTimer = 0;
            Audio.SFX.enemyDie();
        } else {
            Audio.SFX.hit();
        }
    }

    // ═════════════════════════════════════════════════
    // DRAW — articulated enemy body with fluid joints
    // ═════════════════════════════════════════════════
    draw(ctx) {
        const { x, y, w, h, type, hurtTimer, dead, deathTimer, t } = this;

        if (dead) {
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
        if (hurtTimer > 0 && Math.floor(hurtTimer * 12) % 2 === 0) ctx.globalAlpha = 0.4;

        ctx.translate(x + w / 2, y + h);
        ctx.scale(this.facing, 1);

        ctx.shadowColor = this._mainColor();
        ctx.shadowBlur = 8;

        switch (type) {
            case 'bat': this._drawBat(ctx, w, h, t); break;
            case 'boss': this._drawBoss(ctx, w, h, t); break;
            default: this._drawRobot(ctx, w, h, t, type); break;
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
        const c = { bat: '#9d00ff', bot: '#ff2244', spam: '#ff6600', objection: '#ffaa00', rival: '#ff00aa', doubt: '#6600ff', boss: '#ffd700' };
        return c[this.type] || '#ff2244';
    }

    // ── Fluid Bat ──────────────────────────────────
    _drawBat(ctx, w, h, t) {
        const wingFlap = Math.sin(t * 18) * 0.8;
        const bodyBob = Math.sin(t * 4) * 2;
        ctx.translate(0, -h / 2 + bodyBob);

        // Body
        ctx.fillStyle = '#2a004f';
        ctx.beginPath();
        ctx.ellipse(0, 0, w * 0.35, h * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Left wing
        ctx.save();
        ctx.translate(-w * 0.2, 0);
        ctx.rotate(-wingFlap);
        ctx.fillStyle = '#9d00ff';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-w * 0.8, -h * 0.5, -w * 1.2, 0);
        ctx.quadraticCurveTo(-w * 0.5, h * 0.2, 0, h * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Right wing
        ctx.save();
        ctx.translate(w * 0.2, 0);
        ctx.rotate(wingFlap);
        ctx.fillStyle = '#9d00ff';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(w * 0.8, -h * 0.5, w * 1.2, 0);
        ctx.quadraticCurveTo(w * 0.5, h * 0.2, 0, h * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Eye glow
        ctx.fillStyle = '#ff00aa'; ctx.shadowColor = '#ff00aa'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(-w * 0.15, -h * 0.1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.15, -h * 0.1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
    }

    // ── Fluid Robot (Ground enemies) ───────────────
    _drawRobot(ctx, w, h, t, type) {
        const color = this._mainColor();
        const walkCycle = Math.sin(t * 12);
        const isMoving = Math.abs(this.vx) > 5;

        const legAngleL = isMoving ? walkCycle * 0.6 : 0;
        const legAngleR = isMoving ? -walkCycle * 0.6 : 0;
        const armAngleL = isMoving ? -walkCycle * 0.5 : 0;
        const armAngleR = isMoving ? walkCycle * 0.5 : 0;
        const bob = isMoving ? Math.abs(Math.sin(t * 12)) * 3 : Math.sin(t * 3) * 1.5;

        // Proportions
        const torsoH = h * 0.45;
        const legH = h * 0.35;
        const torsoTop = -h + h * 0.2;

        const drawLimb = (ox, oy, angle, length, thickness, color, glow) => {
            ctx.save(); ctx.translate(ox, oy); ctx.rotate(angle);
            ctx.fillStyle = color;
            if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 6; }
            ctx.beginPath(); ctx.roundRect(-thickness / 2, 0, thickness, length, thickness / 2);
            ctx.fill(); ctx.shadowBlur = 0; ctx.restore();
        };

        // Legs (Behind)
        drawLimb(-4, -legH, legAngleL, legH, 7, '#1a0030', null);
        drawLimb(4, -legH, legAngleR, legH, 7, '#1a0030', null);
        // Boots attach at angle
        ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 5;
        ctx.save(); ctx.translate(-4, -legH); ctx.rotate(legAngleL); ctx.fillRect(-5, legH - 4, 10, 4); ctx.restore();
        ctx.save(); ctx.translate(4, -legH); ctx.rotate(legAngleR); ctx.fillRect(-5, legH - 4, 10, 4); ctx.restore();
        ctx.shadowBlur = 0;

        // Torso
        ctx.save();
        ctx.translate(0, bob);
        ctx.fillStyle = '#12001a';
        ctx.beginPath(); ctx.roundRect(-w * 0.4, torsoTop, w * 0.8, torsoH, 4); ctx.fill();
        ctx.fillStyle = color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.roundRect(-w * 0.3, torsoTop + torsoH * 0.2, w * 0.6, torsoH * 0.15, 2); ctx.fill();
        ctx.shadowBlur = 0;

        // Arms
        drawLimb(-w * 0.45, torsoTop + 5, armAngleL, h * 0.35, 6, '#1a0030', null);
        drawLimb(w * 0.45, torsoTop + 5, armAngleR, h * 0.35, 6, '#1a0030', null);

        // Head
        ctx.fillStyle = '#0c0018';
        ctx.beginPath(); ctx.roundRect(-w * 0.35, -h, w * 0.7, h * 0.25, 3); ctx.fill();
        ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 12;
        ctx.fillRect(-w * 0.25, -h + h * 0.08, w * 0.5, h * 0.08); // visor
        ctx.shadowBlur = 0;

        // Label above head
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.font = `bold 7px monospace`; ctx.textAlign = 'center';
        const label = { bot: 'BOT', spam: 'SPAM', objection: 'OBJEÇÃO', rival: 'rival', doubt: 'DÚVIDA' };
        ctx.fillText(label[type] || '??', 0, -h - 4);
        ctx.textAlign = 'left';
        ctx.restore();
    }

    // ── Fluid Boss ─────────────────────────────────
    _drawBoss(ctx, w, h, t) {
        const bob = Math.sin(t * 2) * 4;
        const breath = Math.sin(t * 3) * 0.05;

        ctx.translate(0, bob);

        // Hover engines
        const engineFire = Math.abs(Math.sin(t * 20));
        ctx.fillStyle = '#ff4400'; ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 15;
        ctx.beginPath(); ctx.arc(-w * 0.3, -8, 8 + engineFire * 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.3, -8, 8 + engineFire * 4, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;

        ctx.scale(1 + breath, 1 - breath);

        // Main chassis
        ctx.fillStyle = '#0a0000';
        ctx.beginPath(); ctx.roundRect(-w * 0.45, -h * 0.8, w * 0.9, h * 0.8, 8); ctx.fill();

        // Armor plates
        ctx.fillStyle = '#ffd700'; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 10;
        ctx.fillRect(-w * 0.45, -h * 0.75, w * 0.9, 6);
        ctx.fillRect(-w * 0.45, -h * 0.5, w * 0.9, 6);
        ctx.fillRect(-w * 0.45, -h * 0.25, w * 0.9, 6);

        // Core glow
        ctx.fillStyle = 'rgba(255,215,0,0.3)';
        ctx.beginPath(); ctx.arc(0, -h * 0.5, w * 0.25, 0, Math.PI * 2); ctx.fill();

        // Head
        ctx.fillStyle = '#1a0000'; ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.roundRect(-w * 0.35, -h, w * 0.7, h * 0.2, 4); ctx.fill();

        // Eyes
        ctx.fillStyle = '#ff0000'; ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.ellipse(-w * 0.15, -h * 0.9, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(w * 0.15, -h * 0.9, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;

        // Label
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
        ctx.fillText('BOSS', 0, -h * 0.5);
        ctx.textAlign = 'left';
    }
}
