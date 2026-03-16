/* ═══════════════════════════════════════════════
   CVJ GAME — PLAYER.JS  (v2 — fluid articulated body)
   Lead character with smooth sinusoidal animation,
   jointed limbs, dust particles, and afterimage FX.
═══════════════════════════════════════════════ */
class Player {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.w = 36; this.h = 60;
        this.vx = 0; this.vy = 0;
        this.onGround = false;

        this.hp = 100; this.maxHp = 100;
        this.score = 0; this.coins = 0;

        this.speed = 180; this.jumpForce = -460;
        this.jumpsLeft = 2; this.facing = 1;

        // Continuous time for smooth animation
        this.t = 0;
        this.state = 'idle';
        this.animFrame = 0; this.animTimer = 0; this.animSpeed = 0.1;

        // Melee
        this.attackTimer = 0; this.attackDuration = 0.25;
        this.attackCooldown = 0; this.attackBox = null; this.attackPower = 25;

        // Ranged
        this.shootCooldown = 0; this.shootTimer = 0; this.pendingShot = null;

        // Dash
        this.dashTimer = 0; this.dashCooldown = 0;
        this.dashDuration = 0.18; this.dashPower = 12;
        this.isDashing = false; this.dashBox = null;

        // Crouch
        this.isCrouching = false;

        // Hurt
        this.hurtTimer = 0; this.hurtDuration = 0.4;
        this.invincible = false; this.invincibleTimer = 0;

        // Dust particles (walking / landing)
        this.dustParticles = [];
        this.trailParticles = [];
        this.wasOnGround = false;

        // Ghost trail for dash
        this.ghosts = [];

        // Colors
        this.bodyColor = '#1e4d7a';
        this.legColor = '#153d60';
        this.skinColor = '#c4a882';
        this.accentColor = '#00f5ff';
        this.armorColor = '#2e7ab0';
        this.hairColor = '#0a1a30';
    }

    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(dt) {
        this.t += dt;

        // Timers
        if (this.attackTimer > 0) this.attackTimer -= dt;
        if (this.attackCooldown > 0) this.attackCooldown -= dt;
        if (this.hurtTimer > 0) this.hurtTimer -= dt;
        if (this.shootCooldown > 0) this.shootCooldown -= dt;
        if (this.shootTimer > 0) this.shootTimer -= dt;
        if (this.dashCooldown > 0) this.dashCooldown -= dt;
        if (this.invincibleTimer > 0) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) this.invincible = false;
        }
        if (this.state === 'dead') return;

        const hurt = this.hurtTimer > 0;
        const attacking = this.attackTimer > 0;

        // Landing effect
        if (this.onGround && !this.wasOnGround) {
            this._spawnDust(6, this.cx, this.y + this.h);
            Audio.SFX.land();
        }
        this.wasOnGround = this.onGround;

        // Dash
        if (this.dashTimer > 0) {
            this.dashTimer -= dt;
            this.isDashing = true;
            this.vx = this.facing * 520;
            this._spawnTrail(4, this.accentColor);
            // Store ghost snapshot
            if (this.ghosts.length < 5) {
                this.ghosts.push({ x: this.x, y: this.y, facing: this.facing, alpha: 0.5 });
            }
            this.dashBox = { x: this.x, y: this.y, w: this.w, h: this.h };
        } else {
            if (this.isDashing) this.vx *= 0.25;
            this.isDashing = false; this.dashBox = null;
        }

        // Crouch
        this.isCrouching = !this.isDashing && !hurt && !attacking &&
            Input.isDown() && this.onGround;

        // Input
        if (!hurt && !this.isDashing) {
            if (!this.isCrouching) {
                if (Input.isLeft()) { this.vx = -this.speed; this.facing = -1; }
                else if (Input.isRight()) { this.vx = this.speed; this.facing = 1; }
                else { this.vx *= 0.7; if (Math.abs(this.vx) < 5) this.vx = 0; }
            } else {
                this.vx *= 0.85; if (Math.abs(this.vx) < 5) this.vx = 0;
            }

            if (Input.isJump() && this.jumpsLeft > 0) {
                this.vy = this.jumpForce; this.jumpsLeft--;
                Audio.SFX.jump();
                this._spawnDust(4, this.cx, this.y + this.h);
            }

            if (Input.isDash() && this.dashCooldown <= 0) {
                this.dashTimer = this.dashDuration; this.dashCooldown = 0.7;
                this.invincible = true; this.invincibleTimer = this.dashDuration + 0.05;
                this.ghosts = [];
                Audio.SFX.attack();
            }

            if (!attacking && Input.isAttack() && this.attackCooldown <= 0) {
                this.attackTimer = this.attackDuration; this.attackCooldown = 0.45;
                this.vx = 0; Audio.SFX.attack(); this._buildAttackBox();
            }

            if (Input.isShoot() && this.shootCooldown <= 0) {
                this.shootCooldown = 0.38; this.shootTimer = 0.22;
                Audio.SFX.attack();
                const px = this.facing > 0 ? this.x + this.w + 4 : this.x - 28;
                this.pendingShot = { x: px, y: this.y + this.h * 0.3, facing: this.facing };
            }
        }

        // Walking dust
        if (this.onGround && Math.abs(this.vx) > 80 && Math.random() < 0.3) {
            this._spawnDust(1, this.cx + (Math.random() - 0.5) * 16, this.y + this.h);
        }

        // Trail (air/dash)
        if (Math.abs(this.vx) > 100 || !this.onGround) {
            this._spawnTrail(1, this.isDashing ? this.accentColor :
                (this.onGround ? '#00f5ff' : 'rgba(157,0,255,0.5)'));
        }

        // Update particles
        this.trailParticles = this.trailParticles.filter(p => {
            p.alpha -= dt * 3; p.y -= dt * 20; return p.alpha > 0;
        });
        this.dustParticles = this.dustParticles.filter(p => {
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.vy -= 30 * dt; p.alpha -= dt * 2.5; p.size *= 0.97;
            return p.alpha > 0;
        });
        this.ghosts = this.ghosts.filter(g => { g.alpha -= dt * 4; return g.alpha > 0; });

        // Attack box
        if (this.attackTimer > 0) this._buildAttackBox(); else this.attackBox = null;
        if (this.isDashing) this.dashBox = { x: this.x, y: this.y, w: this.w, h: this.h };

        // State
        if (hurt) this.state = 'hurt';
        else if (this.isDashing) this.state = 'dash';
        else if (this.isCrouching) this.state = 'crouch';
        else if (this.shootTimer > 0) this.state = 'shoot';
        else if (attacking) this.state = 'attack';
        else if (!this.onGround) this.state = this.vy < 0 ? 'jump' : 'fall';
        else if (Math.abs(this.vx) > 10) this.state = 'walk';
        else this.state = 'idle';

        this.animTimer += dt;
        if (this.animTimer >= this.animSpeed) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 8;
        }
        if (this.onGround) this.jumpsLeft = 2;
    }

    _buildAttackBox() {
        const r = 40;
        this.attackBox = {
            x: this.facing > 0 ? this.x + this.w : this.x - r,
            y: this.y + 8, w: r, h: this.h - 16
        };
    }

    takeDamage(a) {
        if (this.invincible || this.state === 'dead') return;
        this.hp = Math.max(0, this.hp - a);
        this.hurtTimer = this.hurtDuration;
        this.invincible = true; this.invincibleTimer = 1.2;
        this.vy = -200; Audio.SFX.damage();
        if (this.hp <= 0) this.state = 'dead';
    }

    heal(a) { this.hp = Math.min(this.maxHp, this.hp + a); }
    addCoin() { this.coins++; this.score += 10; Audio.SFX.coin(); }
    addScore(v) { this.score += v; }

    _spawnTrail(n, color) {
        for (let i = 0; i < n; i++) {
            this.trailParticles.push({
                x: this.cx + (Math.random() - 0.5) * this.w,
                y: this.y + this.h - Math.random() * 10,
                alpha: 0.6 + Math.random() * 0.4, color
            });
        }
    }
    _spawnDust(n, px, py) {
        for (let i = 0; i < n; i++) {
            this.dustParticles.push({
                x: px + (Math.random() - 0.5) * 12,
                y: py - Math.random() * 3,
                vx: (Math.random() - 0.5) * 60,
                vy: -15 - Math.random() * 30,
                alpha: 0.6 + Math.random() * 0.3,
                size: 3 + Math.random() * 4,
                color: 'rgba(180,180,200,0.6)'
            });
        }
    }

    // ═════════════════════════════════════════════════
    // DRAW — articulated human body with smooth joints
    // ═════════════════════════════════════════════════
    draw(ctx) {
        const { x, y, w, h, facing, state, invincible, invincibleTimer, t } = this;
        if (invincible && Math.floor(invincibleTimer * 10) % 2 === 0) return;

        // Dust particles (screen space)
        for (const d of this.dustParticles) {
            ctx.save();
            ctx.globalAlpha = d.alpha;
            ctx.fillStyle = d.color;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Trail particles
        for (const p of this.trailParticles) {
            ctx.save();
            ctx.globalAlpha = p.alpha * 0.5;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y + 2, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Dash ghosts
        for (const g of this.ghosts) {
            ctx.save();
            ctx.globalAlpha = g.alpha * 0.3;
            ctx.fillStyle = this.accentColor;
            ctx.shadowColor = this.accentColor; ctx.shadowBlur = 12;
            // Simple silhouette
            ctx.beginPath();
            ctx.ellipse(g.x + w / 2, g.y + h * 0.35, w * 0.35, h * 0.25, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(g.x + w / 2, g.y + h * 0.12, w * 0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Aura de Insight (Brilho que aumenta com as moedas coletadas até 10)
        const glowLevel = Math.min(this.coins / 10, 1);
        if (glowLevel > 0) {
            ctx.save();
            ctx.globalAlpha = glowLevel * 0.3 + 0.1;
            ctx.fillStyle = this.accentColor;
            ctx.shadowColor = this.accentColor;
            ctx.shadowBlur = 15 + glowLevel * 30;
            ctx.beginPath();
            ctx.ellipse(x + w / 2, y + h * 0.5, w * 0.5 + glowLevel * 10, h * 0.5 + glowLevel * 10, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.save();
        ctx.translate(x + w / 2, y + h);
        ctx.scale(facing, 1);

        // Smooth continuous animation values
        const walkCycle = Math.sin(t * 10);      // legs/arms oscillation
        const breathe = Math.sin(t * 2) * 0.5;  // idle breathing
        const isWalking = state === 'walk';
        const isJumping = state === 'jump' || state === 'fall';
        const isAtk = state === 'attack';
        const isDash = state === 'dash';
        const isShoot = state === 'shoot';
        const isCrouch = state === 'crouch';
        const isHurt = state === 'hurt';

        // Body proportions (from bottom center)
        const headR = w * 0.28;
        const torsoH = h * 0.30;
        const legH = h * 0.32;
        const armH = h * 0.28;

        // ── Limb angles ──────────────────────────────
        let legAngleL = 0, legAngleR = 0, armAngleL = 0, armAngleR = 0;
        let torsoLean = 0, headTilt = 0;

        if (isWalking) {
            legAngleL = walkCycle * 0.55;
            legAngleR = -walkCycle * 0.55;
            armAngleL = -walkCycle * 0.45;
            armAngleR = walkCycle * 0.45;
            torsoLean = walkCycle * 0.04;
        } else if (isJumping) {
            const jumpPhase = this.vy < 0 ? -0.4 : 0.3;
            legAngleL = jumpPhase; legAngleR = -jumpPhase * 0.5;
            armAngleL = -0.5; armAngleR = -0.5;
        } else if (isAtk) {
            const atkPh = this.attackTimer / this.attackDuration;
            armAngleR = -1.2 + atkPh * 0.8;
            armAngleL = 0.3;
            torsoLean = -0.08;
        } else if (isDash) {
            armAngleL = 0.8; armAngleR = -0.9;
            legAngleL = -0.5; legAngleR = 0.3;
            torsoLean = -0.15;
        } else if (isShoot) {
            armAngleR = -0.2;
            armAngleL = 0.1;
        } else if (isCrouch) {
            legAngleL = 0.7; legAngleR = -0.5;
            armAngleL = 0.4; armAngleR = -0.3;
        } else if (isHurt) {
            torsoLean = 0.1;
            armAngleL = -0.3; armAngleR = 0.4;
        } else {
            // Idle: subtle sway
            legAngleL = breathe * 0.02;
            armAngleL = breathe * 0.06;
            armAngleR = -breathe * 0.06;
        }

        const crouchSquash = isCrouch ? 0.65 : 1;
        const yOff = isCrouch ? 0 : 0;

        // Helper: draw rounded limb
        const drawLimb = (ox, oy, angle, length, thickness, color, glow) => {
            ctx.save();
            ctx.translate(ox, oy);
            ctx.rotate(angle);
            ctx.fillStyle = color;
            if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 6; }
            ctx.beginPath();
            ctx.roundRect(-thickness / 2, 0, thickness, length, thickness / 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.restore();
        };

        // ── LEGS (behind body) ────────────────────────
        const legOx = 5;
        const legThick = 7;
        const legLen = legH * crouchSquash;
        const bootH = 5;

        // Left leg
        ctx.save();
        ctx.translate(-legOx, -legH - (isCrouch ? 0 : torsoH * 0.2));
        ctx.rotate(legAngleL);
        ctx.fillStyle = this.legColor;
        ctx.beginPath();
        ctx.roundRect(-legThick / 2, 0, legThick, legLen, 3);
        ctx.fill();
        // Boot
        ctx.fillStyle = this.accentColor;
        ctx.shadowColor = this.accentColor; ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.roundRect(-legThick / 2 - 1, legLen - bootH, legThick + 2, bootH + 2, 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();

        // Right leg
        ctx.save();
        ctx.translate(legOx, -legH - (isCrouch ? 0 : torsoH * 0.2));
        ctx.rotate(legAngleR);
        ctx.fillStyle = this.legColor;
        ctx.beginPath();
        ctx.roundRect(-legThick / 2, 0, legThick, legLen, 3);
        ctx.fill();
        ctx.fillStyle = this.accentColor;
        ctx.shadowColor = this.accentColor; ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.roundRect(-legThick / 2 - 1, legLen - bootH, legThick + 2, bootH + 2, 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();

        // ── TORSO ─────────────────────────────────────
        const torsoW = w * 0.55;
        const torsoTop = -h + headR * 1.4;
        ctx.save();
        ctx.rotate(torsoLean);
        // Torso body
        ctx.fillStyle = this.bodyColor;
        ctx.beginPath();
        ctx.roundRect(-torsoW / 2, torsoTop, torsoW, torsoH * crouchSquash, 4);
        ctx.fill();
        // Chest armor panel
        ctx.fillStyle = this.accentColor; ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.roundRect(-torsoW * 0.35, torsoTop + torsoH * 0.15, torsoW * 0.7, torsoH * 0.35, 3);
        ctx.fill();
        ctx.globalAlpha = 1;
        // Accent stripes
        ctx.fillStyle = this.accentColor; ctx.shadowColor = this.accentColor; ctx.shadowBlur = 4;
        ctx.fillRect(-torsoW / 2, torsoTop + 2, 2, torsoH * 0.6 * crouchSquash);
        ctx.fillRect(torsoW / 2 - 2, torsoTop + 2, 2, torsoH * 0.6 * crouchSquash);
        ctx.shadowBlur = 0;

        // ── ARMS ──────────────────────────────────────
        const armThick = 6;
        const armLen = armH * crouchSquash;
        const shoulderY = torsoTop + 4;

        // Left arm (behind)
        drawLimb(-torsoW / 2 - 2, shoulderY, armAngleL, armLen, armThick, this.armorColor, null);

        // Right arm (attack arm)
        ctx.save();
        ctx.translate(torsoW / 2 + 2, shoulderY);
        ctx.rotate(armAngleR);
        ctx.fillStyle = this.armorColor;
        ctx.beginPath();
        ctx.roundRect(-armThick / 2, 0, armThick, armLen, 3);
        ctx.fill();
        // Fist / hand
        const fistColor = isAtk ? '#ff00aa' : isDash ? '#ffffff' : this.accentColor;
        ctx.fillStyle = fistColor; ctx.shadowColor = fistColor; ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, armLen + 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Gun barrel (shoot state)
        if (isShoot) {
            ctx.fillStyle = '#0a2040';
            ctx.fillRect(-2, armLen - 2, 4, 18);
            ctx.fillStyle = this.accentColor; ctx.shadowColor = this.accentColor;
            ctx.shadowBlur = 14 * Math.abs(Math.sin(t * 40));
            ctx.beginPath();
            ctx.arc(0, armLen + 16, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        ctx.restore();

        // ── HEAD ──────────────────────────────────────
        const headCy = torsoTop - headR * 0.6;
        ctx.save();
        ctx.rotate(headTilt);
        // Hair / helmet
        ctx.fillStyle = this.hairColor;
        ctx.beginPath();
        ctx.arc(0, headCy, headR, 0, Math.PI * 2);
        ctx.fill();
        // Face area
        ctx.fillStyle = this.skinColor;
        ctx.beginPath();
        ctx.arc(0, headCy + 2, headR * 0.72, -0.3, Math.PI + 0.3, true);
        ctx.fill();
        // Visor / eye strip
        const visorColor = isHurt ? '#ff2244' : isAtk ? '#ff00aa' : isDash ? '#ffffff' : this.accentColor;
        ctx.fillStyle = visorColor; ctx.shadowColor = visorColor; ctx.shadowBlur = 10;
        ctx.fillRect(-headR * 0.65, headCy - 2, headR * 1.3, 5);
        ctx.shadowBlur = 0;
        // Helmet ridge
        ctx.strokeStyle = this.accentColor; ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(0, headCy, headR + 1, -Math.PI * 0.7, -Math.PI * 0.3);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.restore();

        ctx.restore(); // torso lean

        // ── Attack slash VFX ──────────────────────────
        if (isAtk) {
            const prog = 1 - this.attackTimer / this.attackDuration;
            ctx.save();
            ctx.globalAlpha = 0.7 * (1 - prog);
            ctx.strokeStyle = '#ff00aa'; ctx.lineWidth = 3;
            ctx.shadowColor = '#ff00aa'; ctx.shadowBlur = 18;
            const slashR = 30 + prog * 20;
            ctx.beginPath();
            ctx.arc(w * 0.6, -h * 0.45, slashR, -0.8 + prog, 0.8 + prog);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(w * 0.6, -h * 0.35, slashR * 0.7, -0.5 + prog * 1.5, 0.5 + prog * 1.5);
            ctx.stroke();
            ctx.globalAlpha = 1; ctx.shadowBlur = 0;
            ctx.restore();
        }

        ctx.restore(); // main transform
    }
}
