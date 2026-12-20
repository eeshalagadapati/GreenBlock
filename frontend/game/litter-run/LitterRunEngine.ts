import {
  BASE_COINS_PER_ITEM,
  CAMERA_LERP_SPEED,
  DEPOSIT_INTERVAL_SEC,
  DROP_OFF_ARROW_THRESHOLD,
  HIT_BAG_DROP_RATIO,
  isOnWalkableRoadOrSidewalk,
  isPointOnZebraCrossing,
  LITTER_KINDS,
  MAGNET_PULL_SPEED_PX_PER_SEC,
  MAX_LITTER_POOL,
  PLAYER_HITBOX_RADIUS_PX,
  POPUP_POOL_SIZE,
  ROUND_DURATION_SEC,
  RUSH_HOUR_DURATION_SEC,
  RUSH_HOUR_START_ELAPSED_SEC,
  SCREEN_SHAKE_DURATION_SEC,
  SCREEN_SHAKE_INTENSITY_PX,
  TOTAL_LITTER_COUNT,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "@frontend/game/litter-run/config";
import { DropOffZone } from "@frontend/game/litter-run/entities/DropOffZone";
import { LitterItem } from "@frontend/game/litter-run/entities/LitterItem";
import { Player } from "@frontend/game/litter-run/entities/Player";
import { InputSystem } from "@frontend/game/litter-run/systems/InputSystem";
import { TrafficSystem } from "@frontend/game/litter-run/systems/TrafficSystem";
import { buildWorldCacheCanvas } from "@frontend/game/litter-run/systems/WorldCache";
import {
  addRoundEarnings,
  getPlayerStats,
  readProgress,
} from "@frontend/game/litter-run/upgrades";
import type {
  FloatingPopup,
  GamePhase,
  HudSnapshot,
  LitterKind,
  PlayerStats,
  RoundResults,
  Vec2,
} from "@shared/types/litter-run";

// TODO: Add sound effects via SoundManager when audio assets are integrated.
// TODO: Add sweep dust/sparkle particle effects, pedestrians, and power-ups.

const MAX_DT_SEC = 0.05;
const START_SPAWN: Vec2 = { x: 1500, y: 1500 };

export class LitterRunEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly onSnapshot: (snapshot: HudSnapshot) => void;
  private readonly input = new InputSystem();
  private readonly player = new Player(START_SPAWN.x, START_SPAWN.y);
  private readonly dropOff = new DropOffZone();
  private readonly traffic = new TrafficSystem();

  private readonly litterPool: LitterItem[] = [];
  private readonly popupPool: FloatingPopup[] = [];
  private readonly bagMultipliers: number[] = [];
  private readonly bagKinds: LitterKind[] = [];
  private readonly tempPlayerPos: Vec2 = { x: 0, y: 0 };

  private worldCache: HTMLCanvasElement | null = null;
  private stats: PlayerStats;

  private phase: GamePhase = "menu";
  private viewWidth = 800;
  private viewHeight = 520;
  private cameraX = START_SPAWN.x - 400;
  private cameraY = START_SPAWN.y - 260;

  private timeRemaining = ROUND_DURATION_SEC;
  private elapsedRoundTime = 0;
  private totalActiveLitter = TOTAL_LITTER_COUNT;
  private baseCoinsEarned = 0;
  private bonusCoinsEarned = 0;
  private rushBonusCoinsEarned = 0;
  private roundCoins = 0;
  private itemsCollected = 0;
  private itemsDeposited = 0;
  private timesHit = 0;
  private depositCooldown = 0;
  private shakeTimer = 0;
  private elapsedTime = 0;
  private rushHourActive = false;
  private results: RoundResults | null = null;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private lastSnapshotEmit = 0;
  private destroyed = false;

  private readonly handleRushHourDropBound = (x: number, y: number): void => {
    this.spawnLitterAt(x, y, 2);
  };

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

    // Pre-allocate object pools (zero hot-loop GC).
    for (let i = 0; i < MAX_LITTER_POOL; i++) {
      this.litterPool.push(new LitterItem());
    }
    for (let i = 0; i < POPUP_POOL_SIZE; i++) {
      this.popupPool.push({
        active: false,
        x: 0,
        y: 0,
        vy: -58,
        text: "",
        life: 0,
        maxLife: 0.9,
        color: "#fde047",
      });
    }

    this.stats = getPlayerStats(readProgress().upgrades);
    this.player.applyStats(this.stats);

    this.worldCache = buildWorldCacheCanvas();
    this.spawnInitialLitter();
    this.resize();
    this.centerCameraInstant();
    this.input.attach();
    this.emitSnapshot(true);
    this.startLoop();
  }

  public syncUpgrades(): void {
    this.stats = getPlayerStats(readProgress().upgrades);
    this.player.applyStats(this.stats);
    this.emitSnapshot(true);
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
    this.stats = getPlayerStats(readProgress().upgrades);
    this.phase = "playing";
    this.timeRemaining = ROUND_DURATION_SEC;
    this.elapsedRoundTime = 0;
    this.baseCoinsEarned = 0;
    this.bonusCoinsEarned = 0;
    this.rushBonusCoinsEarned = 0;
    this.roundCoins = 0;
    this.itemsCollected = 0;
    this.itemsDeposited = 0;
    this.timesHit = 0;
    this.depositCooldown = 0;
    this.shakeTimer = 0;
    this.rushHourActive = false;
    this.results = null;
    this.bagMultipliers.length = 0;
    this.bagKinds.length = 0;

    for (let i = 0; i < this.popupPool.length; i++) {
      this.popupPool[i].active = false;
    }

    this.traffic.reset();
    this.player.reset(START_SPAWN.x, START_SPAWN.y, this.stats);
    this.spawnInitialLitter();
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

  private spawnInitialLitter(): void {
    for (let i = 0; i < this.litterPool.length; i++) {
      this.litterPool[i].state = "inactive";
    }

    let spawned = 0;
    let attempts = 0;
    while (spawned < TOTAL_LITTER_COUNT && attempts < 2200) {
      attempts += 1;
      const x = 140 + Math.random() * (WORLD_WIDTH - 280);
      const y = 140 + Math.random() * (WORLD_HEIGHT - 280);

      if (!isOnWalkableRoadOrSidewalk(x, y)) continue;

      let tooClose = false;
      for (let i = 0; i < spawned; i++) {
        const existing = this.litterPool[i];
        const dx = x - existing.x;
        const dy = y - existing.y;
        if (dx * dx + dy * dy < 54 * 54) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const kind = LITTER_KINDS[spawned % LITTER_KINDS.length];
      this.litterPool[spawned].reset(kind, x, y, Math.random(), 1);
      spawned += 1;
    }

    this.totalActiveLitter = spawned;
  }

  private spawnLitterAt(
    x: number,
    y: number,
    valueMultiplier: number,
    forcedKind?: LitterKind,
  ): void {
    for (let i = 0; i < this.litterPool.length; i++) {
      const slot = this.litterPool[i];
      if (slot.state === "inactive" || slot.state === "collected") {
        const kind =
          forcedKind ??
          LITTER_KINDS[Math.floor(Math.random() * LITTER_KINDS.length)];
        slot.reset(kind, x, y, Math.random(), valueMultiplier);
        if (valueMultiplier > 1) {
          this.totalActiveLitter += 1;
        }
        return;
      }
    }
  }

  private spawnPopup(
    x: number,
    y: number,
    text: string,
    color = "#fde047",
  ): void {
    for (let i = 0; i < this.popupPool.length; i++) {
      const p = this.popupPool[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vy = -60;
        p.text = text;
        p.life = 0;
        p.maxLife = 0.9;
        p.color = color;
        return;
      }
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

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.phase === "playing") {
      this.elapsedRoundTime += dt;
      this.timeRemaining = Math.max(0, ROUND_DURATION_SEC - this.elapsedRoundTime);

      if (this.timeRemaining <= 0) {
        this.finishRound();
        return;
      }

      const prevRush = this.rushHourActive;
      this.rushHourActive =
        this.elapsedRoundTime >= RUSH_HOUR_START_ELAPSED_SEC &&
        this.elapsedRoundTime <
          RUSH_HOUR_START_ELAPSED_SEC + RUSH_HOUR_DURATION_SEC;

      if (prevRush !== this.rushHourActive) {
        this.emitSnapshot(true);
      }

      const inputVec = this.input.getVector();
      this.player.update(dt, inputVec);
      this.player.setBagState(this.bagMultipliers.length, this.stats.bagCapacity);

      // Camera smooth follow clamped to world bounds
      const targetCamX = this.player.x - this.viewWidth / 2;
      const targetCamY = this.player.y - this.viewHeight / 2;
      const smooth = Math.min(1, dt * CAMERA_LERP_SPEED);
      this.cameraX += (targetCamX - this.cameraX) * smooth;
      this.cameraY += (targetCamY - this.cameraY) * smooth;
      this.clampCamera();

      this.tempPlayerPos.x = this.player.x;
      this.tempPlayerPos.y = this.player.y;

      const playerOnCrossing = isPointOnZebraCrossing(
        this.player.x,
        this.player.y,
      );

      // Update traffic system (cars, look-ahead, crossing yield, warnings, rush drops)
      const roundProgress = this.elapsedRoundTime / ROUND_DURATION_SEC;
      this.traffic.update(
        dt,
        roundProgress,
        this.rushHourActive,
        this.tempPlayerPos,
        playerOnCrossing,
        this.cameraX,
        this.cameraY,
        this.viewWidth,
        this.viewHeight,
        this.handleRushHourDropBound,
      );

      // Check forgiving player vs car collision (disabled on zebra crossings & while invulnerable)
      if (!playerOnCrossing && !this.player.isInvulnerable) {
        const hitCar = this.traffic.checkPlayerHit(
          this.player.x,
          this.player.y,
          PLAYER_HITBOX_RADIUS_PX,
        );
        if (hitCar) {
          this.handleCarHit(hitCar.orientation === "horizontal" ? hitCar.direction : 0, hitCar.orientation === "vertical" ? hitCar.direction : 0);
        }
      }

      // Magnet auto-pull & broom collection (stops collecting when bag full or stunned)
      const bagHasRoom = this.bagMultipliers.length < this.stats.bagCapacity;
      if (bagHasRoom && !this.player.isStunned) {
        const broom = this.player.getBroomHitbox();
        const reachSq = (broom.radius + 14) * (broom.radius + 14);
        const magnetSq = this.stats.magnetRadius * this.stats.magnetRadius;

        for (let i = 0; i < this.litterPool.length; i++) {
          const piece = this.litterPool[i];
          if (piece.state !== "idle") continue;
          if (this.bagMultipliers.length >= this.stats.bagCapacity) break;

          // Magnet pulls litter smoothly toward player.
          if (this.stats.magnetRadius > 0) {
            const mdx = this.player.x - piece.x;
            const mdy = this.player.y - piece.y;
            if (mdx * mdx + mdy * mdy <= magnetSq) {
              piece.applyMagnetPull(dt, this.tempPlayerPos, MAGNET_PULL_SPEED_PX_PER_SEC);
            }
          }

          const dx = piece.x - broom.x;
          const dy = piece.y - broom.y;
          if (dx * dx + dy * dy <= reachSq) {
            piece.startCollect(this.tempPlayerPos);
            this.bagMultipliers.push(piece.valueMultiplier);
            this.bagKinds.push(piece.kind);
            this.itemsCollected += 1;
            this.player.setBagState(
              this.bagMultipliers.length,
              this.stats.bagCapacity,
            );
            this.emitSnapshot(true);
          }
        }
      }

      // Drop-off emptying animation & coin breakdown
      if (
        this.bagMultipliers.length > 0 &&
        this.dropOff.isPlayerInside(this.player.x, this.player.y)
      ) {
        this.depositCooldown -= dt;
        if (this.depositCooldown <= 0) {
          this.depositCooldown = DEPOSIT_INTERVAL_SEC;
          const mult = this.bagMultipliers.pop() ?? 1;
          this.bagKinds.pop();
          this.itemsDeposited += 1;

          const base = BASE_COINS_PER_ITEM;
          const upgradeBonus = this.stats.dropValueBonus;
          const subtotal = base + upgradeBonus;
          const totalForItem = subtotal * mult;
          const rushExtra = totalForItem - subtotal;

          this.baseCoinsEarned += base;
          this.bonusCoinsEarned += upgradeBonus;
          this.rushBonusCoinsEarned += rushExtra;
          this.roundCoins += totalForItem;

          this.player.setBagState(
            this.bagMultipliers.length,
            this.stats.bagCapacity,
          );
          this.dropOff.triggerDepositPulse();

          this.spawnPopup(
            this.dropOff.x + (Math.random() - 0.5) * 44,
            this.dropOff.y - 38,
            mult > 1 ? `+${totalForItem} (2x!)` : `+${totalForItem}`,
            mult > 1 ? "#fef08a" : "#fde047",
          );

          this.emitSnapshot(true);
        }
      } else {
        this.depositCooldown = 0;
      }
    }

    // Update litter suck-in animations
    this.tempPlayerPos.x = this.player.x;
    this.tempPlayerPos.y = this.player.y;
    for (let i = 0; i < this.litterPool.length; i++) {
      this.litterPool[i].update(dt, this.tempPlayerPos);
    }

    // Update pooled floating coin popups
    for (let i = 0; i < this.popupPool.length; i++) {
      const p = this.popupPool[i];
      if (!p.active) continue;
      p.life += dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        p.active = false;
      }
    }

    if (this.phase === "playing" && now - this.lastSnapshotEmit > 100) {
      this.emitSnapshot(false);
    }
  }

  private handleCarHit(carDirX: number, carDirY: number): void {
    this.timesHit += 1;
    this.shakeTimer = SCREEN_SHAKE_DURATION_SEC;

    // Knock player slightly sideways + along car direction so they escape the lane.
    const kbX = carDirX !== 0 ? carDirX : (Math.random() > 0.5 ? 1 : -1) * 0.65;
    const kbY = carDirY !== 0 ? carDirY : (Math.random() > 0.5 ? 1 : -1) * 0.65;
    this.player.triggerHit(kbX, kbY);

    // Drop 30% of bag contents as collectable litter scattered nearby.
    const bagLen = this.bagMultipliers.length;
    if (bagLen > 0) {
      const dropCount = Math.max(1, Math.round(bagLen * HIT_BAG_DROP_RATIO));
      for (let i = 0; i < dropCount && this.bagMultipliers.length > 0; i++) {
        const mult = this.bagMultipliers.pop() ?? 1;
        const kind = this.bagKinds.pop() ?? "wrapper";
        this.itemsCollected = Math.max(0, this.itemsCollected - 1);

        const angle = Math.random() * Math.PI * 2;
        const dist = 48 + Math.random() * 54;
        const sx = Math.max(80, Math.min(WORLD_WIDTH - 80, this.player.x + Math.cos(angle) * dist));
        const sy = Math.max(80, Math.min(WORLD_HEIGHT - 80, this.player.y + Math.sin(angle) * dist));
        this.spawnLitterAt(sx, sy, mult, kind);
      }
      this.player.setBagState(this.bagMultipliers.length, this.stats.bagCapacity);
      this.spawnPopup(this.player.x, this.player.y - 34, `-${dropCount} dropped!`, "#fb7185");
    } else {
      this.spawnPopup(this.player.x, this.player.y - 34, "OUCH!", "#fb7185");
    }

    this.emitSnapshot(true);
  }

  private finishRound(): void {
    this.phase = "gameover";
    this.rushHourActive = false;

    const { highScore, isNewBest } = addRoundEarnings(this.roundCoins);
    const cleanlinessPct = Math.min(
      100,
      Math.round((this.itemsCollected / Math.max(1, this.totalActiveLitter)) * 100),
    );

    this.results = {
      itemsCollected: this.itemsCollected,
      itemsDeposited: this.itemsDeposited,
      baseCoins: this.baseCoinsEarned,
      bonusCoins: this.bonusCoinsEarned,
      rushBonusCoins: this.rushBonusCoinsEarned,
      coinsEarned: this.roundCoins,
      timesHit: this.timesHit,
      cleanlinessPct,
      highScore,
      isNewBest,
    };

    this.emitSnapshot(true);
  }

  private emitSnapshot(force: boolean): void {
    if (!force && this.phase !== "playing") return;
    this.lastSnapshotEmit = performance.now();

    const cleanlinessPct = Math.min(
      100,
      Math.round((this.itemsCollected / Math.max(1, this.totalActiveLitter)) * 100),
    );

    this.onSnapshot({
      phase: this.phase,
      timeRemaining: Math.ceil(this.timeRemaining),
      coins: this.roundCoins,
      bankCoins: readProgress().coins,
      bagCount: this.bagMultipliers.length,
      bagCapacity: this.stats.bagCapacity,
      itemsCleaned: this.itemsCollected,
      totalLitter: this.totalActiveLitter,
      cleanlinessPct,
      bagFull: this.bagMultipliers.length >= this.stats.bagCapacity,
      rushHourActive: this.rushHourActive,
      timesHit: this.timesHit,
      results: this.results,
    });
  }

  private draw(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);

    const shakeX =
      this.shakeTimer > 0
        ? (Math.random() - 0.5) * 2 * SCREEN_SHAKE_INTENSITY_PX * (this.shakeTimer / SCREEN_SHAKE_DURATION_SEC)
        : 0;
    const shakeY =
      this.shakeTimer > 0
        ? (Math.random() - 0.5) * 2 * SCREEN_SHAKE_INTENSITY_PX * (this.shakeTimer / SCREEN_SHAKE_DURATION_SEC)
        : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Cached static world background
    if (this.worldCache) {
      const sx = Math.max(0, Math.floor(this.cameraX));
      const sy = Math.max(0, Math.floor(this.cameraY));
      const sw = Math.min(WORLD_WIDTH - sx, Math.ceil(this.viewWidth) + 2);
      const sh = Math.min(WORLD_HEIGHT - sy, Math.ceil(this.viewHeight) + 2);

      if (sw > 0 && sh > 0) {
        ctx.drawImage(
          this.worldCache,
          sx,
          sy,
          sw,
          sh,
          sx - this.cameraX,
          sy - this.cameraY,
          sw,
          sh,
        );
      }
    }

    // 2. World-space entities
    ctx.save();
    ctx.translate(-this.cameraX, -this.cameraY);

    const highlightDropOff =
      this.bagMultipliers.length / Math.max(1, this.stats.bagCapacity) >=
      DROP_OFF_ARROW_THRESHOLD;
    this.dropOff.draw(ctx, highlightDropOff);

    const pad = 40;
    const minX = this.cameraX - pad;
    const maxX = this.cameraX + this.viewWidth + pad;
    const minY = this.cameraY - pad;
    const maxY = this.cameraY + this.viewHeight + pad;

    for (let i = 0; i < this.litterPool.length; i++) {
      const piece = this.litterPool[i];
      if (piece.state === "inactive" || piece.state === "collected") continue;
      if (
        piece.state === "idle" &&
        (piece.x < minX || piece.x > maxX || piece.y < minY || piece.y > maxY)
      ) {
        continue;
      }
      piece.draw(ctx, this.elapsedTime);
    }

    this.player.draw(ctx);

    this.traffic.draw(
      ctx,
      this.cameraX,
      this.cameraY,
      this.viewWidth,
      this.viewHeight,
    );

    // Pooled floating popups
    for (let i = 0; i < this.popupPool.length; i++) {
      const p = this.popupPool[i];
      if (!p.active) continue;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "800 20px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#111314";
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();

    // 3. Screen-edge warning telegraphs (red flashing "!" for fast-approaching cars)
    if (this.phase === "playing") {
      this.drawTrafficWarnings(ctx);
      if (highlightDropOff) {
        this.drawDropOffEdgeArrow(ctx);
      }
    }
  }

  private drawTrafficWarnings(ctx: CanvasRenderingContext2D): void {
    if (this.traffic.warningCount === 0) return;
    const flashOn = Math.floor(this.elapsedTime * 10) % 2 === 0;

    for (let i = 0; i < this.traffic.warningCount; i++) {
      const w = this.traffic.warnings[i];
      const pad = 26;
      const x =
        w.edge === "left"
          ? pad
          : w.edge === "right"
            ? this.viewWidth - pad
            : w.coord;
      const y =
        w.edge === "top"
          ? pad + 56
          : w.edge === "bottom"
            ? this.viewHeight - pad
            : w.coord;

      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = flashOn ? "#ef4444" : "#b91c1c";
      ctx.strokeStyle = "#fef2f2";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, flashOn ? 18 : 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 19px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", 0, 1);
      ctx.restore();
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
