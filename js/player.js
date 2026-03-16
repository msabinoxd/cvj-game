/* ═══════════════════════════════════════════════
   CVJ GAME — PLAYER.JS
   Lead character: walk, jump (double), melee attack,
   ranged shot (C), dash (Shift), crouch (↓)
═══════════════════════════════════════════════ */
class Player {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.w = 36; this.h = 60;
        this.vx = 0; this.vy = 0;
        this.onGround = false;

        this.hp = 100; this.maxHp = 100;
        this.score = 0; this.coins = 0;

        // movement
        this.speed = 180;
        this.jumpForce = -460;
        this.jumpsLeft = 2;
        this.facing = 1;

        // state
        this.state = 'idle';
        this.animFrame = 0; this.animTimer = 0; this.animSpeed = 0.1;

        // melee attack
        this.attackTimer = 0; this.attackDuration = 0.25;
        this.attackCooldown = 0; this.attackBox = null; this.attackPower = 25;

        // ranged attack
        this.shootCooldown = 0; this.shootTimer = 0;
        this.pendingShot = null; // picked up by game.js

        // dash
        this.dashTimer = 0; this.dashCooldown = 0;
        this.dashDuration = 0.18; this.dashPower = 12;
        this.isDashing = false; this.dashBox = null;

        // crouch
        this.isCrouching = false;

        // hurt / invincible
        this.hurtTimer = 0; this.hurtDuration = 0.4;
        this.invincible = false; this.invincibleTimer = 0;

        // visual
        this.trailParticles = [];
        this.bodyColor = '#1e4d7a';
        this.legColor = '#153d60';
        this.accentColor = '#00f5ff';
        this.armorColor = '#2e7ab0';
    }

    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(dt) {
        // ── Timers ──────────────────────────────────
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

        // ── Dash active ──────────────────────────────
        if (this.dashTimer > 0) {
            this.dashTimer -= dt;
            this.isDashing = true;
            this.vx = this.facing * 520;
            this._spawnTrail(4, this.accentColor);
            this.dashBox = { x: this.x, y: this.y, w: this.w, h: this.h };
        } else {
            if (this.isDashing) { this.vx *= 0.25; } // brake
            this.isDashing = false;
            this.dashBox = null;
        }

        // ── Crouch ───────────────────────────────────
        this.isCrouching = !this.isDashing && !hurt && !attacking &&
            Input.isDown() && this.onGround;

        // ── Input (skip if hurt or dashing) ──────────
        if (!hurt && !this.isDashing) {
            if (!this.isCrouching) {
                if (Input.isLeft()) { this.vx = -this.speed; this.facing = -1; }
                else if (Input.isRight()) { this.vx = this.speed; this.facing = 1; }
                else { this.vx *= 0.7; if (Math.abs(this.vx) < 5) this.vx = 0; }
            } else {
                this.vx *= 0.85; if (Math.abs(this.vx) < 5) this.vx = 0;
            }

            // Jump (double jump)
            if (Input.isJump() && this.jumpsLeft > 0) {
                this.vy = this.jumpForce; this.jumpsLeft--;
                Audio.SFX.jump();
                this._spawnTrail(6, '#00f5ff');
            }

            // Dash (Shift)
            if (Input.isDash() && this.dashCooldown <= 0) {
                this.dashTimer = this.dashDuration;
                this.dashCooldown = 0.7;
                this.invincible = true;
                this.invincibleTimer = this.dashDuration + 0.05;
                Audio.SFX.attack();
                this._spawnTrail(14, this.accentColor);
            }

            // Melee (Z)
            if (!attacking && Input.isAttack() && this.attackCooldown <= 0) {
                this.attackTimer = this.attackDuration;
                this.attackCooldown = 0.45;
                this.vx = 0;
                Audio.SFX.attack();
                this._buildAttackBox();
            }

            // Ranged shot (C / E)
            if (Input.isShoot() && this.shootCooldown <= 0) {
                this.shootCooldown = 0.38;
                this.shootTimer = 0.22;
                Audio.SFX.attack();
                const projX = this.facing > 0 ? this.x + this.w + 4 : this.x - 28;
                const projY = this.y + this.h * 0.3;
                this.pendingShot = { x: projX, y: projY, facing: this.facing };
            }
        }

        // Trail when airborne or fast
        if (Math.abs(this.vx) > 100 || !this.onGround) {
            this._spawnTrail(1, this.isDashing ? this.accentColor :
                (this.onGround ? '#00f5ff' : 'rgba(157,0,255,0.5)'));
        }

        // Update trail
        this.trailParticles = this.trailParticles.filter(p => {
            p.alpha -= dt * 3; p.y -= dt * 20; return p.alpha > 0;
        });

        // Attack box
        if (this.attackTimer > 0) this._buildAttackBox();
        else this.attackBox = null;

        // Dash box
        if (this.isDashing) this.dashBox = { x: this.x, y: this.y, w: this.w, h: this.h };

        // State machine
        if (hurt) this.state = 'hurt';
        else if (this.isDashing) this.state = 'dash';
        else if (this.isCrouching) this.state = 'crouch';
        else if (this.shootTimer > 0) this.state = 'shoot';
        else if (attacking) this.state = 'attack';
        else if (!this.onGround) this.state = this.vy < 0 ? 'jump' : 'fall';
        else if (Math.abs(this.vx) > 10) this.state = 'walk';
        else this.state = 'idle';

        // Anim
        this.animTimer += dt;
        if (this.animTimer >= this.animSpeed) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % this._frameCount();
        }

        if (this.onGround) this.jumpsLeft = 2;
    }

    _frameCount() {
        return ({
            idle: 4, walk: 6, jump: 2, fall: 2, attack: 3,
            shoot: 2, dash: 2, crouch: 1, hurt: 2, dead: 1
        })[this.state] || 4;
    }

    _buildAttackBox() {
        const reach = 38;
        this.attackBox = {
            x: this.facing > 0 ? this.x + this.w : this.x - reach,
            y: this.y + 8, w: reach, h: this.h - 16
        };
    }

    takeDamage(amount) {
        if (this.invincible || this.state === 'dead') return;
        this.hp = Math.max(0, this.hp - amount);
        this.hurtTimer = this.hurtDuration;
        this.invincible = true; this.invincibleTimer = 1.2;
        this.vy = -200;
        Audio.SFX.damage();
        if (this.hp <= 0) this.state = 'dead';
    }

    heal(amount) { this.hp = Math.min(this.maxHp, this.hp + amount); }
    addCoin() { this.coins++; this.score += 10; Audio.SFX.coin(); }
    addScore(v) { this.score += v; }

    _spawnTrail(count, color) {
        for (let i = 0; i < count; i++) {
            this.trailParticles.push({
                x: this.cx + (Math.random() - 0.5) * this.w,
                y: this.y + this.h - Math.random() * 10,
                alpha: 0.6 + Math.random() * 0.4, color
            });
        }
    }

    // ── DRAW ─────────────────────────────────────────
    draw(ctx) {
        const { x, y, w, h, facing, state, animFrame, invincible, invincibleTimer } = this;

        if (invincible && Math.floor(invincibleTimer * 8) % 2 === 0) return;

        // Trail particles
        for (const p of this.trailParticles) {
            ctx.save();
            ctx.globalAlpha = p.alpha * 0.5;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - 4, p.y, 8, 4);
            ctx.restore();
        }

        // Dash ghost copies
        if (state === 'dash') {
            for (let g = 2; g >= 1; g--) {
                ctx.save();
                ctx.globalAlpha = 0.12 * g;
                ctx.fillStyle = this.accentColor;
                ctx.shadowColor = this.accentColor; ctx.shadowBlur = 8;
                ctx.fillRect(x - facing * g * 20, y, w, h);
                ctx.restore();
            }
        }

        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.scale(facing, 1);
        ctx.translate(-w / 2, -h / 2);

        ctx.shadowColor = this.accentColor;
        ctx.shadowBlur = state === 'attack' ? 22 : state === 'dash' ? 20 : state === 'shoot' ? 16 : 8;

        if (state === 'crouch') this._drawCrouch(ctx, w, h);
        else if (state === 'shoot') this._drawShoot(ctx, w, h);
        else this._drawStanding(ctx, w, h, state, animFrame);

        ctx.restore();
    }

    _drawStanding(ctx, w, h, state, animFrame) {
        const bob = Math.sin(animFrame * Math.PI * 0.5) * (state === 'walk' ? 2 : 0);
        const legSwing = state === 'walk' ? Math.sin(animFrame * Math.PI) * 8 : 0;
        const armSwing = state === 'walk' ? Math.sin(animFrame * Math.PI) * 10 : 0;
        const armExtend = state === 'attack' ? 14 : state === 'dash' ? 18 : 0;

        // Legs
        ctx.fillStyle = this.legColor;
        ctx.fillRect(3, h * 0.55 + bob, 12, h * 0.45 - legSwing);
        ctx.fillRect(w - 15, h * 0.55 + bob, 12, h * 0.45 + legSwing);
        ctx.fillStyle = this.accentColor; ctx.shadowBlur = 6;
        ctx.fillRect(2, h * 0.90 + bob - legSwing, 13, 6);
        ctx.fillRect(w - 15, h * 0.90 + bob + legSwing, 13, 6);
        ctx.shadowBlur = 0;

        // Torso
        ctx.fillStyle = this.bodyColor;
        ctx.fillRect(1, h * 0.22 + bob, w - 2, h * 0.36);
        ctx.fillStyle = this.accentColor; ctx.globalAlpha = 0.28;
        ctx.fillRect(5, h * 0.26 + bob, w - 10, h * 0.18);
        ctx.globalAlpha = 1;
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(4, h * 0.26 + bob, 2, h * 0.2);
        ctx.fillRect(w - 6, h * 0.26 + bob, 2, h * 0.2);

        // Arms
        ctx.fillStyle = this.armorColor;
        ctx.fillRect(-8, h * 0.24 + bob + armSwing, 10, h * 0.3);
        ctx.fillRect(w - 2 + armExtend, h * 0.24 + bob - armSwing, 10, h * 0.3);

        // Fist
        const fistColor = state === 'attack' ? '#ff00aa' : state === 'dash' ? this.accentColor : this.accentColor;
        ctx.fillStyle = fistColor; ctx.shadowColor = fistColor; ctx.shadowBlur = 8;
        ctx.fillRect(w - 1 + armExtend, h * 0.44 + bob - armSwing, 10, 9);
        ctx.shadowBlur = 0;

        // Head
        ctx.fillStyle = '#1a3050';
        ctx.fillRect(3, bob, w - 6, h * 0.24);
        const visor = state === 'hurt' ? '#ff2244' :
            state === 'attack' ? '#ff00aa' :
                state === 'dash' ? '#ffffff' : this.accentColor;
        ctx.fillStyle = visor; ctx.shadowColor = visor; ctx.shadowBlur = 12;
        ctx.fillRect(5, h * 0.06 + bob, w - 10, h * 0.1);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#2a4060';
        ctx.fillRect(3, bob, 4, h * 0.14);
        ctx.fillRect(w - 7, bob, 4, h * 0.14);

        // Melee slash effect
        if (state === 'attack') {
            ctx.globalAlpha = 0.8 - (1 - this.attackTimer / this.attackDuration) * 0.5;
            ctx.strokeStyle = '#ff00aa'; ctx.lineWidth = 3;
            ctx.shadowColor = '#ff00aa'; ctx.shadowBlur = 20;
            ctx.beginPath(); ctx.moveTo(w, h * 0.3 + bob); ctx.lineTo(w + 42, h * 0.2 + bob); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(w, h * 0.5 + bob); ctx.lineTo(w + 48, h * 0.45 + bob); ctx.stroke();
            ctx.globalAlpha = 1;
        }
    }

    _drawCrouch(ctx, w, h) {
        const ch = h * 0.55; const cy = h - ch;
        // Legs compressed
        ctx.fillStyle = this.legColor;
        ctx.fillRect(3, cy + ch * 0.5, 12, ch * 0.5);
        ctx.fillRect(w - 15, cy + ch * 0.5, 12, ch * 0.5);
        ctx.fillStyle = this.accentColor; ctx.shadowBlur = 6;
        ctx.fillRect(2, cy + ch - 6, 13, 6);
        ctx.fillRect(w - 15, cy + ch - 6, 13, 6);
        ctx.shadowBlur = 0;
        // Body
        ctx.fillStyle = this.bodyColor;
        ctx.fillRect(1, cy + ch * 0.1, w - 2, ch * 0.45);
        // Arms spread wide
        ctx.fillStyle = this.armorColor;
        ctx.fillRect(-12, cy + ch * 0.15, 12, ch * 0.32);
        ctx.fillRect(w, cy + ch * 0.15, 12, ch * 0.32);
        // Head (crouched — yellow visor for stealth mode)
        ctx.fillStyle = '#1a3050';
        ctx.fillRect(4, cy, w - 8, ch * 0.28);
        ctx.fillStyle = '#ffaa00'; ctx.shadowColor = '#ffaa00'; ctx.shadowBlur = 10;
        ctx.fillRect(6, cy + ch * 0.06, w - 12, ch * 0.1);
        ctx.shadowBlur = 0;
    }

    _drawShoot(ctx, w, h) {
        const bob = Math.sin(this.shootTimer * 25) * 1.5;

        // Legs (stance)
        ctx.fillStyle = this.legColor;
        ctx.fillRect(3, h * 0.55 + bob, 12, h * 0.45);
        ctx.fillRect(w - 15, h * 0.55 + bob, 12, h * 0.45);
        ctx.fillStyle = this.accentColor; ctx.shadowBlur = 6;
        ctx.fillRect(2, h * 0.90 + bob, 13, 6);
        ctx.fillRect(w - 15, h * 0.90 + bob, 13, 6);
        ctx.shadowBlur = 0;
        // Torso
        ctx.fillStyle = this.bodyColor;
        ctx.fillRect(1, h * 0.22 + bob, w - 2, h * 0.36);
        // Back arm down
        ctx.fillStyle = this.armorColor;
        ctx.fillRect(-8, h * 0.28 + bob, 10, h * 0.22);
        // Gun arm fully extended
        ctx.fillStyle = this.armorColor;
        ctx.fillRect(w - 2, h * 0.24 + bob, 20, h * 0.2);
        // Barrel
        ctx.fillStyle = '#0a1a2a';
        ctx.fillRect(w + 16, h * 0.32 + bob, 14, 7);
        // Muzzle flash
        const flash = Math.abs(Math.sin(this.shootTimer * 40));
        ctx.fillStyle = this.accentColor; ctx.shadowColor = this.accentColor;
        ctx.shadowBlur = 20 * flash; ctx.globalAlpha = 0.6 + flash * 0.4;
        ctx.beginPath();
        ctx.arc(w + 30, h * 0.355 + bob, 5 + flash * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        // Head
        ctx.fillStyle = '#1a3050';
        ctx.fillRect(3, bob, w - 6, h * 0.24);
        ctx.fillStyle = this.accentColor; ctx.shadowColor = this.accentColor; ctx.shadowBlur = 12;
        ctx.fillRect(5, h * 0.06 + bob, w - 10, h * 0.1);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#2a4060';
        ctx.fillRect(3, bob, 4, h * 0.14);
        ctx.fillRect(w - 7, bob, 4, h * 0.14);
    }
}
