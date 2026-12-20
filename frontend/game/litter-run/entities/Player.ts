import {
  BASE_BAG_CAPACITY,
  BASE_BROOM_HIT_RADIUS_PX,
  BASE_BROOM_REACH_PX,
  BASE_COINS_PER_ITEM,
  BASE_PLAYER_SPEED_PX_PER_SEC,
  HIT_INVULNERABILITY_SEC,
  HIT_KNOCKBACK_SPEED_PX_PER_SEC,
  HIT_STUN_DURATION_SEC,
  PALETTE,
  PLAYER_VISUAL_RADIUS_PX,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "@frontend/game/litter-run/config";
import type { PlayerStats, Vec2 } from "@shared/types/litter-run";

export interface BroomHitbox {
  x: number;
  y: number;
  radius: number;
}

const FALLBACK_STATS: PlayerStats = {
  bagCapacity: BASE_BAG_CAPACITY,
  moveSpeed: BASE_PLAYER_SPEED_PX_PER_SEC,
  broomReach: BASE_BROOM_REACH_PX,
  broomHitRadius: BASE_BROOM_HIT_RADIUS_PX,
  broomScale: 1,
  magnetRadius: 0,
  dropValueBonus: 0,
  coinsPerItem: BASE_COINS_PER_ITEM,
};

export class Player {
  public x: number;
  public y: number;
  public angle: number;
  public isMoving = false;
  public stats: PlayerStats = FALLBACK_STATS;

  public stunTimer = 0;
  public invulnTimer = 0;

  private knockbackVx = 0;
  private knockbackVy = 0;
  private walkPhase = 0;
  private sweepPhase = 0;
  private starPhase = 0;
  private bagCount = 0;
  private bagCapacity = BASE_BAG_CAPACITY;

  constructor(startX: number, startY: number) {
    this.x = startX;
    this.y = startY;
    this.angle = -Math.PI / 2;
  }

  public applyStats(stats: PlayerStats): void {
    this.stats = stats;
    this.bagCapacity = stats.bagCapacity;
  }

  public reset(startX: number, startY: number, stats: PlayerStats): void {
    this.x = startX;
    this.y = startY;
    this.angle = -Math.PI / 2;
    this.isMoving = false;
    this.stunTimer = 0;
    this.invulnTimer = 0;
    this.knockbackVx = 0;
    this.knockbackVy = 0;
    this.walkPhase = 0;
    this.sweepPhase = 0;
    this.starPhase = 0;
    this.bagCount = 0;
    this.applyStats(stats);
  }

  public setBagState(count: number, capacity: number): void {
    this.bagCount = count;
    this.bagCapacity = capacity;
  }

  public get isStunned(): boolean {
    return this.stunTimer > 0;
  }

  public get isInvulnerable(): boolean {
    return this.invulnTimer > 0;
  }

  public triggerHit(dirX: number, dirY: number): void {
    this.stunTimer = HIT_STUN_DURATION_SEC;
    this.invulnTimer = HIT_INVULNERABILITY_SEC;
    const mag = Math.hypot(dirX, dirY) || 1;
    this.knockbackVx = (dirX / mag) * HIT_KNOCKBACK_SPEED_PX_PER_SEC;
    this.knockbackVy = (dirY / mag) * HIT_KNOCKBACK_SPEED_PX_PER_SEC;
  }

  public update(dt: number, input: Vec2): void {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    // Apply decaying knockback velocity (even while stunned).
    const kbMag = Math.hypot(this.knockbackVx, this.knockbackVy);
    if (kbMag > 4) {
      this.x += this.knockbackVx * dt;
      this.y += this.knockbackVy * dt;
      const decay = Math.max(0, 1 - dt * 5.8);
      this.knockbackVx *= decay;
      this.knockbackVy *= decay;
    } else {
      this.knockbackVx = 0;
      this.knockbackVy = 0;
    }

    if (this.stunTimer > 0) {
      this.stunTimer = Math.max(0, this.stunTimer - dt);
      this.starPhase += dt * 7;
      this.isMoving = false;
      this.clampToWorld();
      return;
    }

    const magnitude = Math.hypot(input.x, input.y);
    this.isMoving = magnitude > 0.02;

    if (this.isMoving) {
      const clampedMag = Math.min(1, magnitude);
      const nx = input.x / magnitude;
      const ny = input.y / magnitude;

      this.x += nx * this.stats.moveSpeed * clampedMag * dt;
      this.y += ny * this.stats.moveSpeed * clampedMag * dt;

      const targetAngle = Math.atan2(ny, nx);
      let diff = targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 14);

      this.walkPhase += dt * (8 + clampedMag * 6);
      this.sweepPhase += dt * 11;
    } else {
      this.walkPhase *= Math.max(0, 1 - dt * 10);
      this.sweepPhase *= Math.max(0, 1 - dt * 6);
    }

    this.clampToWorld();
  }

  private clampToWorld(): void {
    const margin = PLAYER_VISUAL_RADIUS_PX + 16;
    this.x = Math.max(margin, Math.min(WORLD_WIDTH - margin, this.x));
    this.y = Math.max(margin, Math.min(WORLD_HEIGHT - margin, this.y));
  }

  public getBroomHitbox(): BroomHitbox {
    const sweepOffset = Math.sin(this.sweepPhase) * 0.35;
    const broomAngle = this.angle + sweepOffset;
    return {
      x: this.x + Math.cos(broomAngle) * this.stats.broomReach,
      y: this.y + Math.sin(broomAngle) * this.stats.broomReach,
      radius: this.stats.broomHitRadius,
    };
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    // Faint circular magnet radius ring around the player when magnet is unlocked.
    if (this.stats.magnetRadius > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.38)";
      ctx.fillStyle = "rgba(56, 189, 248, 0.06)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.stats.magnetRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Invulnerability blink (only after stun or during flicker windows).
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      this.drawBody(ctx);
      ctx.restore();
    } else {
      this.drawBody(ctx);
    }

    // Circling stun stars above head while stunned!
    if (this.stunTimer > 0) {
      ctx.save();
      ctx.translate(this.x, this.y - 24);
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#854d0e";
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        const a = this.starPhase + (i * Math.PI * 2) / 3;
        const sx = Math.cos(a) * 18;
        const sy = Math.sin(a) * 6;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawBody(ctx: CanvasRenderingContext2D): void {
    const bob = this.isMoving ? Math.sin(this.walkPhase) * 2.6 : 0;
    const stepL = this.isMoving ? Math.sin(this.walkPhase) * 5 : 0;
    const stepR = this.isMoving ? -Math.sin(this.walkPhase) * 5 : 0;
    const sweepAngle = this.isMoving ? Math.sin(this.sweepPhase) * 0.42 : 0.1;
    const bagRatio =
      this.bagCapacity > 0 ? Math.min(1, this.bagCount / this.bagCapacity) : 0;
    const broomHeadHalfH = 10 * this.stats.broomScale;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Shadow
    ctx.fillStyle = PALETTE.shadow;
    ctx.beginPath();
    ctx.ellipse(0, 13, 19, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(this.angle);

    // Feet
    ctx.fillStyle = "#1f2937";
    ctx.beginPath();
    ctx.ellipse(stepL, -9, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(stepR, 9, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Growing trash bag backpack
    if (bagRatio > 0) {
      const bagRadius = 8 + bagRatio * 9;
      ctx.fillStyle = bagRatio >= 1 ? "#ef4444" : "#22c55e";
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-15, 0, bagRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.beginPath();
      ctx.arc(-15 - bagRadius * 0.28, -bagRadius * 0.28, bagRadius * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Swinging broom scaled by broomWidth upgrade
    ctx.save();
    ctx.translate(6, 8);
    ctx.rotate(sweepAngle - 0.15);

    if (this.isMoving) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
      ctx.lineWidth = 4 * this.stats.broomScale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, this.stats.broomReach, -0.55, 0.55);
      ctx.stroke();
    }

    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(29, 0);
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#a16207";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(26, -broomHeadHalfH, 12, broomHeadHalfH * 2, 4);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Character body
    ctx.save();
    ctx.translate(0, bob * 0.45);
    ctx.fillStyle = "#16a34a";
    ctx.strokeStyle = "#052e16";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#d2ef63";
    ctx.beginPath();
    ctx.roundRect(-5, -13, 6, 26, 3);
    ctx.fill();

    // Head
    ctx.fillStyle = "#fed7aa";
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(3, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eco cap
    ctx.fillStyle = "#111314";
    ctx.beginPath();
    ctx.arc(1, 0, 11, Math.PI * 0.55, Math.PI * 1.45);
    ctx.lineTo(8, -8);
    ctx.lineTo(8, 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#d2ef63";
    ctx.beginPath();
    ctx.roundRect(7, -8, 9, 16, 4);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }
}
