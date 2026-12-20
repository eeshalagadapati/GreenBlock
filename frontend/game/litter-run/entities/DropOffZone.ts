import {
  DROP_OFF_CENTER,
  DROP_OFF_INTERACT_RADIUS,
  DROP_OFF_SIZE,
  PALETTE,
} from "@frontend/game/litter-run/config";

export class DropOffZone {
  public readonly x = DROP_OFF_CENTER.x;
  public readonly y = DROP_OFF_CENTER.y;
  public readonly radius = DROP_OFF_INTERACT_RADIUS;

  private pulsePhase = 0;
  private depositFlash = 0;

  public triggerDepositPulse(): void {
    this.depositFlash = 1;
  }

  public isPlayerInside(px: number, py: number): boolean {
    const dx = px - this.x;
    const dy = py - this.y;
    return dx * dx + dy * dy <= this.radius * this.radius;
  }

  public update(dt: number): void {
    this.pulsePhase += dt * 3.4;
    if (this.depositFlash > 0) {
      this.depositFlash = Math.max(0, this.depositFlash - dt * 4);
    }
  }

  public draw(ctx: CanvasRenderingContext2D, highlight: boolean): void {
    const pulse = (Math.sin(this.pulsePhase) + 1) / 2;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Interactive ground ring
    ctx.strokeStyle = highlight
      ? "rgba(210, 239, 99, 0.95)"
      : "rgba(22, 163, 74, 0.55)";
    ctx.fillStyle = highlight
      ? `rgba(210, 239, 99, ${0.18 + pulse * 0.16})`
      : `rgba(34, 197, 94, ${0.09 + pulse * 0.06})`;
    ctx.lineWidth = highlight ? 5 : 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + (highlight ? pulse * 6 : 0), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    const { width, height } = DROP_OFF_SIZE;
    const bounce = this.depositFlash * 6;

    // Shadow
    ctx.fillStyle = PALETTE.shadow;
    ctx.beginPath();
    ctx.roundRect(-width / 2 + 6, -height / 2 + 10, width, height, 16);
    ctx.fill();

    // Dumpster / Recycling bin body
    ctx.translate(0, -bounce);
    ctx.fillStyle = PALETTE.dropoffGreen;
    ctx.strokeStyle = PALETTE.dropoffDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, 16);
    ctx.fill();
    ctx.stroke();

    // Inner lid rim
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.roundRect(-width / 2 + 10, -height / 2 + 10, width - 20, height - 20, 10);
    ctx.fill();

    // Bright lime deposit label badge
    ctx.fillStyle = PALETTE.dropoffLime;
    ctx.beginPath();
    ctx.roundRect(-52, -16, 104, 32, 16);
    ctx.fill();

    ctx.fillStyle = "#111314";
    ctx.font = "800 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♻ DROP-OFF", 0, 1);

    ctx.restore();
  }
}
