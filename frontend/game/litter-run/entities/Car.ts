import { PALETTE } from "@frontend/game/litter-run/config";
import type { CarVariant, LaneDirection, LaneOrientation } from "@shared/types/litter-run";

interface VariantSpec {
  length: number;
  width: number;
  speedFactor: number;
  bodyColor: string;
  roofColor: string;
  stripeColor: string;
}

const VARIANT_SPECS: Record<CarVariant, VariantSpec> = {
  "sedan-red": {
    length: 92,
    width: 50,
    speedFactor: 1.05,
    bodyColor: "#ef4444",
    roofColor: "#fca5a5",
    stripeColor: "#991b1b",
  },
  "sedan-blue": {
    length: 94,
    width: 50,
    speedFactor: 1.0,
    bodyColor: "#3b82f6",
    roofColor: "#93c5fd",
    stripeColor: "#1e40af",
  },
  "sedan-yellow": {
    length: 90,
    width: 50,
    speedFactor: 1.12,
    bodyColor: "#facc15",
    roofColor: "#fef08a",
    stripeColor: "#a16207",
  },
  "sedan-purple": {
    length: 92,
    width: 50,
    speedFactor: 0.96,
    bodyColor: "#a855f7",
    roofColor: "#d8b4fe",
    stripeColor: "#6b21a8",
  },
  bus: {
    length: 162,
    width: 60,
    speedFactor: 0.72,
    bodyColor: "#f97316",
    roofColor: "#ffedd5",
    stripeColor: "#c2410c",
  },
  truck: {
    length: 146,
    width: 58,
    speedFactor: 0.78,
    bodyColor: "#14b8a6",
    roofColor: "#f8fafc",
    stripeColor: "#0f766e",
  },
};

export const ALL_CAR_VARIANTS: readonly CarVariant[] = [
  "sedan-red",
  "sedan-blue",
  "sedan-yellow",
  "sedan-purple",
  "bus",
  "truck",
];

export class Car {
  public active = false;
  public laneIndex = 0;
  public orientation: LaneOrientation = "horizontal";
  public direction: LaneDirection = 1;
  public variant: CarVariant = "sedan-red";
  public x = 0;
  public y = 0;
  public length = 92;
  public width = 50;
  public baseSpeed = 215;
  public currentSpeed = 215;
  public dropCooldown = 2.0;

  public reset(
    laneIndex: number,
    orientation: LaneOrientation,
    direction: LaneDirection,
    x: number,
    y: number,
    variant: CarVariant,
    baseRoadSpeed: number,
    dropCooldown: number,
  ): void {
    const spec = VARIANT_SPECS[variant];
    this.active = true;
    this.laneIndex = laneIndex;
    this.orientation = orientation;
    this.direction = direction;
    this.variant = variant;
    this.x = x;
    this.y = y;
    this.length = spec.length;
    this.width = spec.width;
    this.baseSpeed = baseRoadSpeed * spec.speedFactor;
    this.currentSpeed = this.baseSpeed;
    this.dropCooldown = dropCooldown;
  }

  public getHalfExtents(): { halfW: number; halfH: number } {
    if (this.orientation === "horizontal") {
      return { halfW: this.length * 0.5, halfH: this.width * 0.5 };
    }
    return { halfW: this.width * 0.5, halfH: this.length * 0.5 };
  }

  public update(dt: number, targetSpeed: number): void {
    if (!this.active) return;

    // Smooth acceleration / braking toward desired speed.
    const blend = Math.min(1, dt * 6);
    this.currentSpeed += (targetSpeed - this.currentSpeed) * blend;

    const delta = this.currentSpeed * this.direction * dt;
    if (this.orientation === "horizontal") {
      this.x += delta;
    } else {
      this.y += delta;
    }
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;

    const spec = VARIANT_SPECS[this.variant];
    const angle =
      this.orientation === "horizontal"
        ? this.direction === 1
          ? 0
          : Math.PI
        : this.direction === 1
          ? Math.PI / 2
          : -Math.PI / 2;

    const halfL = this.length * 0.5;
    const halfW = this.width * 0.5;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(angle);

    // Shadow
    ctx.fillStyle = PALETTE.shadow;
    ctx.beginPath();
    ctx.roundRect(-halfL + 4, -halfW + 6, this.length, this.width, 12);
    ctx.fill();

    // Wheels
    ctx.fillStyle = "#111827";
    const wheelOffsetX = halfL * 0.58;
    ctx.beginPath();
    ctx.roundRect(-wheelOffsetX - 9, -halfW - 3, 18, 6, 3);
    ctx.roundRect(wheelOffsetX - 9, -halfW - 3, 18, 6, 3);
    ctx.roundRect(-wheelOffsetX - 9, halfW - 3, 18, 6, 3);
    ctx.roundRect(wheelOffsetX - 9, halfW - 3, 18, 6, 3);
    ctx.fill();

    // Body
    ctx.fillStyle = spec.bodyColor;
    ctx.strokeStyle = spec.stripeColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-halfL, -halfW, this.length, this.width, 12);
    ctx.fill();
    ctx.stroke();

    if (this.variant === "truck") {
      // Cargo container
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-halfL + 5, -halfW + 4, this.length * 0.66, this.width - 8, 6);
      ctx.fill();
      ctx.stroke();

      // Cab windshield
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(halfL - 28, -halfW + 7, 15, this.width - 14, 4);
      ctx.fill();
    } else if (this.variant === "bus") {
      // Roof panel with AC vents
      ctx.fillStyle = spec.roofColor;
      ctx.beginPath();
      ctx.roundRect(-halfL + 10, -halfW + 7, this.length - 28, this.width - 14, 8);
      ctx.fill();

      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.roundRect(-34, -10, 24, 20, 4);
      ctx.roundRect(10, -10, 24, 20, 4);
      ctx.fill();

      // Front windshield
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(halfL - 16, -halfW + 6, 10, this.width - 12, 3);
      ctx.fill();
    } else {
      // Sedan windshield + rear window
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(8, -halfW + 7, 16, this.width - 14, 5);
      ctx.roundRect(-26, -halfW + 8, 12, this.width - 16, 4);
      ctx.fill();

      // Roof
      ctx.fillStyle = spec.roofColor;
      ctx.beginPath();
      ctx.roundRect(-14, -halfW + 8, 22, this.width - 16, 6);
      ctx.fill();
    }

    // Headlights
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.roundRect(halfL - 4, -halfW + 7, 4, 9, 2);
    ctx.roundRect(halfL - 4, halfW - 16, 4, 9, 2);
    ctx.fill();

    // Brake taillights
    ctx.fillStyle = "#991b1b";
    ctx.beginPath();
    ctx.roundRect(-halfL, -halfW + 7, 3, 9, 1);
    ctx.roundRect(-halfL, halfW - 16, 3, 9, 1);
    ctx.fill();

    ctx.restore();
  }
}
