import { PALETTE } from "@/game/litter-run/config";
import type { LitterKind, Vec2 } from "@/types/litter-run";

export type LitterState = "idle" | "collecting" | "collected";

export class LitterItem {
  public readonly kind: LitterKind;
  public x: number;
  public y: number;
  public state: LitterState = "idle";

  private readonly phase: number;
  private readonly rotation: number;
  private collectProgress = 0;
  private startX: number;
  private startY: number;
  private targetX: number;
  private targetY: number;

  constructor(kind: LitterKind, x: number, y: number, seed: number) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.startX = x;
    this.startY = y;
    this.targetX = x;
    this.targetY = y;
    this.phase = seed * Math.PI * 2;
    this.rotation = (seed - 0.5) * Math.PI * 1.4;
  }

  public startCollect(target: Vec2): void {
    if (this.state !== "idle") return;
    this.state = "collecting";
    this.collectProgress = 0;
    this.startX = this.x;
    this.startY = this.y;
    this.targetX = target.x;
    this.targetY = target.y;
  }

  public update(dt: number, elapsedTime: number, playerPos: Vec2): void {
    if (this.state === "collected") return;

    if (this.state === "collecting") {
      // Quick suck-in + pop animation toward the player's bag.
      this.targetX = playerPos.x;
      this.targetY = playerPos.y;
      this.collectProgress = Math.min(1, this.collectProgress + dt * 5.6);

      const ease = 1 - Math.pow(1 - this.collectProgress, 2);
      this.x = this.startX + (this.targetX - this.startX) * ease;
      this.y = this.startY + (this.targetY - this.startY) * ease;

      if (this.collectProgress >= 1) {
        this.state = "collected";
      }
      return;
    }

    // Idle state only bobs visually in draw() using elapsedTime.
    void elapsedTime;
  }

  public draw(ctx: CanvasRenderingContext2D, elapsedTime: number): void {
    if (this.state === "collected") return;

    const bob =
      this.state === "idle" ? Math.sin(elapsedTime * 3.2 + this.phase) * 2.2 : 0;
    const scale =
      this.state === "collecting"
        ? 1 + Math.sin(this.collectProgress * Math.PI) * 0.35 - this.collectProgress * 0.85
        : 1;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Shadow
    if (this.state === "idle") {
      ctx.fillStyle = PALETTE.shadow;
      ctx.beginPath();
      ctx.ellipse(0, 8, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, bob);
    ctx.scale(Math.max(0.05, scale), Math.max(0.05, scale));
    ctx.rotate(
      this.state === "collecting"
        ? this.rotation + this.collectProgress * Math.PI * 2
        : this.rotation,
    );

    switch (this.kind) {
      case "wrapper":
        this.drawWrapper(ctx);
        break;
      case "bottle":
        this.drawBottle(ctx);
        break;
      case "can":
        this.drawCan(ctx);
        break;
      case "banana":
        this.drawBanana(ctx);
        break;
      case "paper":
        this.drawPaper(ctx);
        break;
    }

    ctx.restore();
  }

  private drawWrapper(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = "#f43f5e";
    ctx.strokeStyle = "#881337";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-9, -6, 18, 12, 3);
    ctx.fill();
    ctx.stroke();

    // Candy wrapper crinkled tails
    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(-14, -5);
    ctx.lineTo(-14, 5);
    ctx.closePath();
    ctx.moveTo(9, 0);
    ctx.lineTo(14, -5);
    ctx.lineTo(14, 5);
    ctx.closePath();
    ctx.fill();
  }

  private drawBottle(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = "#0369a1";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-6, -10, 12, 20, 4);
    ctx.fill();
    ctx.stroke();

    // Cap
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(-4, -14, 8, 5, 2);
    ctx.fill();

    // Label band
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(-5, -2, 10, 6);
  }

  private drawCan(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = "#9a3412";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-7, -9, 14, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Top/bottom rims
    ctx.fillStyle = "#e5e7eb";
    ctx.fillRect(-6, -9, 12, 3);
    ctx.fillRect(-6, 6, 12, 3);
  }

  private drawBanana(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#854d0e";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 2, 11, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(0, 2, -10, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark tip
    ctx.fillStyle = "#422006";
    ctx.beginPath();
    ctx.arc(10, 1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawPaper(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-8, -7);
    ctx.lineTo(3, -10);
    ctx.lineTo(10, -2);
    ctx.lineTo(7, 9);
    ctx.lineTo(-5, 10);
    ctx.lineTo(-10, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crumple lines
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-5, -3);
    ctx.lineTo(4, 2);
    ctx.moveTo(2, -6);
    ctx.lineTo(-1, 6);
    ctx.stroke();
  }
}
