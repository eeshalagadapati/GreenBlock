import {
  CAMERA_LERP_SPEED,
  COINS_PER_ITEM,
  DEPOSIT_INTERVAL_SEC,
  DROP_OFF_ARROW_THRESHOLD,
  INITIAL_BAG_CAPACITY,
  isOnWalkableRoadOrSidewalk,
  LITTER_KINDS,
  readLitterHighScore,
  ROUND_DURATION_SEC,
  TOTAL_LITTER_COUNT,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  writeLitterHighScore,
} from "@/game/litter-run/config";
import { DropOffZone } from "@/game/litter-run/entities/DropOffZone";
import { LitterItem } from "@/game/litter-run/entities/LitterItem";
import { Player } from "@/game/litter-run/entities/Player";
import { InputSystem } from "@/game/litter-run/systems/InputSystem";
import { buildWorldCacheCanvas } from "@/game/litter-run/systems/WorldCache";
import type {
  FloatingPopup,
  GamePhase,
  HudSnapshot,
  RoundResults,
  Vec2,
} from "@/types/litter-run";

// TODO: Add traffic obstacles (cars moving along road lanes).
// TODO: Add sound effects via SoundManager when audio assets are ready.
// TODO: Add sweep dust/sparkle particle effects and power-ups (speed boost, mega broom, magnet).

const MAX_DT_SEC = 0.05;
const START_SPAWN: Vec2 = { x: 1500, y: 1500 };

export class LitterRunEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly onSnapshot: (snapshot: HudSnapshot) => void;
  private readonly input = new InputSystem();
  private readonly player = new Player(START_SPAWN.x, START_SPAWN.y);
  private readonly dropOff = new DropOffZone();

  private worldCache: HTMLCanvasElement | null = null;
  private litter: LitterItem[] = [];
  private popups: FloatingPopup[] = [];

  private phase: GamePhase = "menu";
  private viewWidth = 800;
  private viewHeight = 520;
  private cameraX = START_SPAWN.x - 400;
  private cameraY = START_SPAWN.y - 260;

  private timeRemaining = ROUND_DURATION_SEC;
  private coins = 0;
  private bagCount = 0;
  private bagCapacity = INITIAL_BAG_CAPACITY;
  private itemsCollected = 0;
  private itemsDeposited = 0;
  private depositCooldown = 0;
  private elapsedTime = 0;
  private results: RoundResults | null = null;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private lastSnapshotEmit = 0;
  private destroyed = false;

  constructor(
    canvas: HTMLCanvasElement,
    onSnapshot: (snapshot: HudSnapshot) => void,
  ) {
    this.canvas = canvas;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not initialize 2D canvas context.");
    }
    this.ctx = context;
    this.onSnapshot = onSnapshot;

    this.worldCache = buildWorldCacheCanvas();
    this.spawnLitter();
    this.resize();
    this.centerCameraInstant();
    this.input.attach();
    this.emitSnapshot(true);
    this.startLoop();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssWidth = Math.max(240, Math.floor(rect.width));
    const cssHeight = Math.max(240, Math.floor(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    this.viewWidth = cssWidth;
    this.viewHeight = cssHeight;

    if (
      this.canvas.width !== Math.floor(cssWidth * dpr) ||
      this.canvas.height !== Math.floor(cssHeight * dpr)
    ) {
      this.canvas.width = Math.floor(cssWidth * dpr);
      this.canvas.height = Math.floor(cssHeight * dpr);
    }

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.clampCamera();
  }

  public setJoystickVector(vec: Vec2): void {
    this.input.setJoystickVector(vec);
  }

  public startRound(): void {
    this.phase = "playing";
    this.timeRemaining = ROUND_DURATION_SEC;
    this.coins = 0;
    this.bagCount = 0;
    this.itemsCollected = 0;
    this.itemsDeposited = 0;
    this.depositCooldown = 0;
    this.results = null;
    this.popups = [];

    this.player.reset(START_SPAWN.x, START_SPAWN.y);
    this.player.setBagState(0, this.bagCapacity);
    this.spawnLitter();
    this.centerCameraInstant();
    this.emitSnapshot(true);
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.input.detach();
  }

  private spawnLitter(): void {
    this.litter = [];
    let attempts = 0;

    while (this.litter.length < TOTAL_LITTER_COUNT && attempts < 2000) {
      attempts += 1;
      const x = 140 + Math.random() * (WORLD_WIDTH - 280);
      const y = 140 + Math.random() * (WORLD_HEIGHT - 280);

      if (!isOnWalkableRoadOrSidewalk(x, y)) continue;

      // Avoid tight overlapping clusters.
      let tooClose = false;
      for (const existing of this.litter) {
        const dx = x - existing.x;
        const dy = y - existing.y;
        if (dx * dx + dy * dy < 54 * 54) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const kind = LITTER_KINDS[this.litter.length % LITTER_KINDS.length];
      this.litter.push(new LitterItem(kind, x, y, Math.random()));
    }
  }

  private centerCameraInstant(): void {
    this.cameraX = this.player.x - this.viewWidth / 2;
    this.cameraY = this.player.y - this.viewHeight / 2;
    this.clampCamera();
  }

  private clampCamera(): void {
    const maxCamX = Math.max(0, WORLD_WIDTH - this.viewWidth);
    const maxCamY = Math.max(0, WORLD_HEIGHT - this.viewHeight);
    this.cameraX = Math.max(0, Math.min(maxCamX, this.cameraX));
    this.cameraY = Math.max(0, Math.min(maxCamY, this.cameraY));
  }

  private startLoop(): void {
    this.lastTimestamp = performance.now();

    const loop = (now: number) => {
      if (this.destroyed) return;

      const dt = Math.min(MAX_DT_SEC, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;

      this.update(dt, now);
      this.draw();

      this.rafId = window.requestAnimationFrame(loop);
    };

    this.rafId = window.requestAnimationFrame(loop);
  }

  private update(dt: number, now: number): void {
    this.elapsedTime += dt;
    this.dropOff.update(dt);

    if (this.phase === "playing") {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);

      if (this.timeRemaining <= 0) {
        this.finishRound();
        return;
      }

      const inputVec = this.input.getVector();
      this.player.update(dt, inputVec);
      this.player.setBagState(this.bagCount, this.bagCapacity);

      // Camera smooth follow clamped to world bounds
      const targetCamX = this.player.x - this.viewWidth / 2;
      const targetCamY = this.player.y - this.viewHeight / 2;
      const smooth = Math.min(1, dt * CAMERA_LERP_SPEED);
      this.cameraX += (targetCamX - this.cameraX) * smooth;
      this.cameraY += (targetCamY - this.cameraY) * smooth;
      this.clampCamera();

      // Broom hitbox collection check (stops collecting when bag is full)
      if (this.bagCount < this.bagCapacity) {
        const broom = this.player.getBroomHitbox();
        const reachSq = (broom.radius + 14) * (broom.radius + 14);

        for (const piece of this.litter) {
          if (piece.state !== "idle") continue;
          if (this.bagCount >= this.bagCapacity) break;

          const dx = piece.x - broom.x;
          const dy = piece.y - broom.y;
          if (dx * dx + dy * dy <= reachSq) {
            piece.startCollect({ x: this.player.x, y: this.player.y });
            this.bagCount += 1;
            this.itemsCollected += 1;
            this.player.setBagState(this.bagCount, this.bagCapacity);
            this.emitSnapshot(true);
          }
        }
      }

      // Drop-off emptying animation + coins
      if (
        this.bagCount > 0 &&
        this.dropOff.isPlayerInside(this.player.x, this.player.y)
      ) {
        this.depositCooldown -= dt;
        if (this.depositCooldown <= 0) {
          this.depositCooldown = DEPOSIT_INTERVAL_SEC;
          this.bagCount -= 1;
          this.itemsDeposited += 1;
          this.coins += COINS_PER_ITEM;
          this.player.setBagState(this.bagCount, this.bagCapacity);
          this.dropOff.triggerDepositPulse();

          this.popups.push({
            x: this.dropOff.x + (Math.random() - 0.5) * 44,
            y: this.dropOff.y - 38,
            vy: -58,
            text: `+${COINS_PER_ITEM}`,
            life: 0,
            maxLife: 0.9,
            color: "#fde047",
          });

          this.emitSnapshot(true);
        }
      } else {
        this.depositCooldown = 0;
      }
    }

    // Update active litter animations
    const playerPos = { x: this.player.x, y: this.player.y };
    for (const piece of this.litter) {
      piece.update(dt, this.elapsedTime, playerPos);
    }

    // Update floating coin popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const popup = this.popups[i];
      popup.life += dt;
      popup.y += popup.vy * dt;
      if (popup.life >= popup.maxLife) {
        this.popups.splice(i, 1);
      }
    }

    // Throttled snapshot update (~10Hz) for smooth timer without React spam
    if (this.phase === "playing" && now - this.lastSnapshotEmit > 100) {
      this.emitSnapshot(false);
    }
  }

  private finishRound(): void {
    this.phase = "gameover";
    const isNewBest = writeLitterHighScore(this.coins);
    const highScore = Math.max(readLitterHighScore(), this.coins);
    const cleanlinessPct = Math.round(
      (this.itemsCollected / Math.max(1, TOTAL_LITTER_COUNT)) * 100,
    );

    this.results = {
      itemsCollected: this.itemsCollected,
      itemsDeposited: this.itemsDeposited,
      coinsEarned: this.coins,
      cleanlinessPct,
      highScore,
      isNewBest,
    };

    this.emitSnapshot(true);
  }

  private emitSnapshot(force: boolean): void {
    if (!force && this.phase !== "playing") return;
    this.lastSnapshotEmit = performance.now();

    const cleanlinessPct = Math.round(
      (this.itemsCollected / Math.max(1, TOTAL_LITTER_COUNT)) * 100,
    );

    this.onSnapshot({
      phase: this.phase,
      timeRemaining: Math.ceil(this.timeRemaining),
      coins: this.coins,
      bagCount: this.bagCount,
      bagCapacity: this.bagCapacity,
      itemsCleaned: this.itemsCollected,
      totalLitter: TOTAL_LITTER_COUNT,
      cleanlinessPct,
      bagFull: this.bagCount >= this.bagCapacity,
      results: this.results,
    });
  }

  private draw(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);

    // 1. Draw visible slice of cached static world map
    if (this.worldCache) {
      const sx = Math.max(0, Math.floor(this.cameraX));
      const sy = Math.max(0, Math.floor(this.cameraY));
      const sw = Math.min(WORLD_WIDTH - sx, Math.ceil(this.viewWidth) + 2);
      const sh = Math.min(WORLD_HEIGHT - sy, Math.ceil(this.viewHeight) + 2);

      if (sw > 0 && sh > 0) {
        ctx.drawImage(this.worldCache, sx, sy, sw, sh, sx - this.cameraX, sy - this.cameraY, sw, sh);
      }
    }

    // 2. World-space entities
    ctx.save();
    ctx.translate(-this.cameraX, -this.cameraY);

    const highlightDropOff =
      this.bagCount / Math.max(1, this.bagCapacity) >= DROP_OFF_ARROW_THRESHOLD;
    this.dropOff.draw(ctx, highlightDropOff);

    // Frustum-cull litter for 60fps
    const pad = 40;
    const minX = this.cameraX - pad;
    const maxX = this.cameraX + this.viewWidth + pad;
    const minY = this.cameraY - pad;
    const maxY = this.cameraY + this.viewHeight + pad;

    for (const piece of this.litter) {
      if (
        piece.state === "idle" &&
        (piece.x < minX || piece.x > maxX || piece.y < minY || piece.y > maxY)
      ) {
        continue;
      }
      piece.draw(ctx, this.elapsedTime);
    }

    this.player.draw(ctx);

    // Floating coin popups
    for (const popup of this.popups) {
      const alpha = Math.max(0, 1 - popup.life / popup.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "800 20px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#111314";
      ctx.lineWidth = 4;
      ctx.strokeText(popup.text, popup.x, popup.y);
      ctx.fillStyle = popup.color;
      ctx.fillText(popup.text, popup.x, popup.y);
      ctx.restore();
    }

    ctx.restore();

    // 3. Screen-edge directional arrow pointing to drop-off when bag >= 70% full
    if (this.phase === "playing" && highlightDropOff) {
      this.drawDropOffEdgeArrow(ctx);
    }
  }

  private drawDropOffEdgeArrow(ctx: CanvasRenderingContext2D): void {
    const screenX = this.dropOff.x - this.cameraX;
    const screenY = this.dropOff.y - this.cameraY;

    const margin = 46;
    const isVisible =
      screenX >= margin &&
      screenX <= this.viewWidth - margin &&
      screenY >= margin &&
      screenY <= this.viewHeight - margin;

    if (isVisible) return;

    const centerX = this.viewWidth / 2;
    const centerY = this.viewHeight / 2;
    const angle = Math.atan2(screenY - centerY, screenX - centerX);

    const halfW = this.viewWidth / 2 - margin;
    const halfH = this.viewHeight / 2 - margin;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const tx = Math.abs(cos) > 0.001 ? halfW / Math.abs(cos) : Number.POSITIVE_INFINITY;
    const ty = Math.abs(sin) > 0.001 ? halfH / Math.abs(sin) : Number.POSITIVE_INFINITY;
    const dist = Math.min(tx, ty);

    const arrowX = centerX + cos * dist;
    const arrowY = centerY + sin * dist;

    ctx.save();
    ctx.translate(arrowX, arrowY);
    ctx.rotate(angle);

    ctx.fillStyle = "#d2ef63";
    ctx.strokeStyle = "#111314";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-14, -15);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-14, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
