import {
  BASE_CAR_SPEED_PX_PER_SEC,
  CAR_SAFE_GAP_PX,
  CAR_SPAWN_MAX_INTERVAL_SEC,
  CAR_SPAWN_MIN_INTERVAL_SEC,
  CAR_WARNING_LEAD_SEC,
  MAX_ACTIVE_CARS,
  ROAD_LANES,
  RUSH_HOUR_DROP_INTERVAL_SEC,
  RUSH_HOUR_SPAWN_MULTIPLIER,
  RUSH_HOUR_SPEED_MULTIPLIER,
  TRAFFIC_RAMP_MAX_MULTIPLIER,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  ZEBRA_CROSSINGS,
} from "@frontend/game/litter-run/config";
import { ALL_CAR_VARIANTS, Car } from "@frontend/game/litter-run/entities/Car";
import type { CarWarning, Vec2 } from "@shared/types/litter-run";

// TODO: Add pedestrian sprites crossing at zebra crossings.
export class TrafficSystem {
  public readonly pool: Car[] = [];
  public readonly warnings: CarWarning[] = [];
  public warningCount = 0;

  private readonly spawnTimers: number[] = [];
  private activeCount = 0;

  constructor() {
    for (let i = 0; i < MAX_ACTIVE_CARS; i++) {
      this.pool.push(new Car());
    }
    for (let i = 0; i < ROAD_LANES.length; i++) {
      this.spawnTimers.push(0.6 + Math.random() * 1.4);
    }
    for (let i = 0; i < 6; i++) {
      this.warnings.push({ active: false, edge: "left", coord: 0 });
    }
  }

  public reset(): void {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].active = false;
    }
    this.activeCount = 0;
    this.warningCount = 0;
    for (let i = 0; i < ROAD_LANES.length; i++) {
      this.spawnTimers[i] = 0.5 + Math.random() * 1.2;
    }
  }

  public update(
    dt: number,
    roundProgress: number,
    rushHourActive: boolean,
    playerPos: Vec2,
    playerOnCrossing: boolean,
    cameraX: number,
    cameraY: number,
    viewWidth: number,
    viewHeight: number,
    onRushHourDrop: (x: number, y: number) => void,
  ): void {
    const clampedProgress = Math.max(0, Math.min(1, roundProgress));
    const ramp =
      1 + (TRAFFIC_RAMP_MAX_MULTIPLIER - 1) * clampedProgress;
    const speedMultiplier = ramp * (rushHourActive ? RUSH_HOUR_SPEED_MULTIPLIER : 1);
    const densityMultiplier = ramp * (rushHourActive ? RUSH_HOUR_SPAWN_MULTIPLIER : 1);

    // 1. Spawn cars up to MAX_ACTIVE_CARS
    for (let laneIdx = 0; laneIdx < ROAD_LANES.length; laneIdx++) {
      this.spawnTimers[laneIdx] -= dt * densityMultiplier;
      if (this.spawnTimers[laneIdx] <= 0) {
        const nextDelay =
          CAR_SPAWN_MIN_INTERVAL_SEC +
          Math.random() *
            (CAR_SPAWN_MAX_INTERVAL_SEC - CAR_SPAWN_MIN_INTERVAL_SEC);
        this.spawnTimers[laneIdx] = nextDelay;

        if (this.activeCount < MAX_ACTIVE_CARS) {
          this.trySpawnCarInLane(laneIdx, BASE_CAR_SPEED_PX_PER_SEC * speedMultiplier);
        }
      }
    }

    // 2. Update active cars with look-ahead spacing & crossing yield
    this.warningCount = 0;

    for (let i = 0; i < this.pool.length; i++) {
      const car = this.pool[i];
      if (!car.active) continue;

      let targetSpeed = car.baseSpeed * (rushHourActive ? 1.1 : 1);

      // Keep safe gap behind the closest car ahead in the same lane (no overlaps).
      for (let j = 0; j < this.pool.length; j++) {
        if (i === j) continue;
        const other = this.pool[j];
        if (!other.active || other.laneIndex !== car.laneIndex) continue;

        const gap = this.getForwardGap(car, other);
        if (gap >= 0 && gap < CAR_SAFE_GAP_PX) {
          const factor = Math.max(0.12, gap / CAR_SAFE_GAP_PX);
          targetSpeed = Math.min(targetSpeed, other.currentSpeed * factor);
        }
      }

      // Yield / slow down if the player is safely standing on a zebra crossing ahead.
      if (playerOnCrossing && this.isPlayerOnCrossingAhead(car, playerPos)) {
        targetSpeed = Math.min(targetSpeed, 48);
      }

      car.update(dt, targetSpeed);

      // Rush hour: cars occasionally toss 2x-value litter onto the road!
      if (rushHourActive) {
        car.dropCooldown -= dt;
        if (car.dropCooldown <= 0) {
          car.dropCooldown = RUSH_HOUR_DROP_INTERVAL_SEC + Math.random() * 1.4;
          if (
            car.x > 160 &&
            car.x < WORLD_WIDTH - 160 &&
            car.y > 160 &&
            car.y < WORLD_HEIGHT - 160
          ) {
            onRushHourDrop(car.x, car.y);
          }
        }
      }

      // Despawn when safely off-world.
      const margin = 220;
      if (
        car.x < -margin ||
        car.x > WORLD_WIDTH + margin ||
        car.y < -margin ||
        car.y > WORLD_HEIGHT + margin
      ) {
        car.active = false;
        this.activeCount = Math.max(0, this.activeCount - 1);
        continue;
      }

      // Check approaching warning telegraph (within ~1.5s of player's lane).
      if (this.warningCount < this.warnings.length && !playerOnCrossing) {
        this.recordWarningIfApproaching(
          car,
          playerPos,
          cameraX,
          cameraY,
          viewWidth,
          viewHeight,
        );
      }
    }
  }

  public checkPlayerHit(px: number, py: number, playerRadius: number): Car | null {
    for (let i = 0; i < this.pool.length; i++) {
      const car = this.pool[i];
      if (!car.active) continue;

      const { halfW, halfH } = car.getHalfExtents();
      const nearestX = Math.max(car.x - halfW, Math.min(px, car.x + halfW));
      const nearestY = Math.max(car.y - halfH, Math.min(py, car.y + halfH));
      const dx = px - nearestX;
      const dy = py - nearestY;

      if (dx * dx + dy * dy <= playerRadius * playerRadius) {
        return car;
      }
    }
    return null;
  }

  public draw(
    ctx: CanvasRenderingContext2D,
    cameraX: number,
    cameraY: number,
    viewWidth: number,
    viewHeight: number,
  ): void {
    const pad = 180;
    const minX = cameraX - pad;
    const maxX = cameraX + viewWidth + pad;
    const minY = cameraY - pad;
    const maxY = cameraY + viewHeight + pad;

    for (let i = 0; i < this.pool.length; i++) {
      const car = this.pool[i];
      if (!car.active) continue;
      if (car.x < minX || car.x > maxX || car.y < minY || car.y > maxY) {
        continue;
      }
      car.draw(ctx);
    }
  }

  private trySpawnCarInLane(laneIndex: number, baseRoadSpeed: number): void {
    const lane = ROAD_LANES[laneIdxSafe(laneIndex)];
    const spawnOffset = 140;
    const x =
      lane.orientation === "horizontal"
        ? lane.direction === 1
          ? -spawnOffset
          : WORLD_WIDTH + spawnOffset
        : lane.centerCoord;
    const y =
      lane.orientation === "vertical"
        ? lane.direction === 1
          ? -spawnOffset
          : WORLD_HEIGHT + spawnOffset
        : lane.centerCoord;

    // Ensure spawn area isn't blocked by another car in the same lane.
    for (let i = 0; i < this.pool.length; i++) {
      const other = this.pool[i];
      if (!other.active || other.laneIndex !== laneIndex) continue;
      const dist =
        lane.orientation === "horizontal"
          ? Math.abs(other.x - x)
          : Math.abs(other.y - y);
      if (dist < 240) {
        return;
      }
    }

    // Find free slot in pool.
    for (let i = 0; i < this.pool.length; i++) {
      const slot = this.pool[i];
      if (slot.active) continue;

      const variant =
        ALL_CAR_VARIANTS[Math.floor(Math.random() * ALL_CAR_VARIANTS.length)];
      slot.reset(
        laneIndex,
        lane.orientation,
        lane.direction,
        x,
        y,
        variant,
        baseRoadSpeed,
        0.8 + Math.random() * RUSH_HOUR_DROP_INTERVAL_SEC,
      );
      this.activeCount += 1;
      return;
    }
  }

  private getForwardGap(car: Car, other: Car): number {
    if (car.orientation === "horizontal") {
      const centerDist = (other.x - car.x) * car.direction;
      if (centerDist <= 0) return -1;
      return centerDist - car.length * 0.5 - other.length * 0.5;
    }
    const centerDist = (other.y - car.y) * car.direction;
    if (centerDist <= 0) return -1;
    return centerDist - car.length * 0.5 - other.length * 0.5;
  }

  private isPlayerOnCrossingAhead(car: Car, playerPos: Vec2): boolean {
    for (let i = 0; i < ZEBRA_CROSSINGS.length; i++) {
      const c = ZEBRA_CROSSINGS[i];
      const onThis =
        playerPos.x >= c.x &&
        playerPos.x <= c.x + c.width &&
        playerPos.y >= c.y &&
        playerPos.y <= c.y + c.height;
      if (!onThis) continue;

      if (car.orientation === "horizontal") {
        const dist = (playerPos.x - car.x) * car.direction - car.length * 0.5;
        return dist > 0 && dist < 190;
      }
      const dist = (playerPos.y - car.y) * car.direction - car.length * 0.5;
      return dist > 0 && dist < 190;
    }
    return false;
  }

  private recordWarningIfApproaching(
    car: Car,
    playerPos: Vec2,
    cameraX: number,
    cameraY: number,
    viewWidth: number,
    viewHeight: number,
  ): void {
    const lane = ROAD_LANES[car.laneIndex];
    const leadDist = Math.max(180, car.currentSpeed * CAR_WARNING_LEAD_SEC);

    if (lane.orientation === "horizontal") {
      if (Math.abs(playerPos.y - lane.centerCoord) > lane.width * 0.55) return;
      const dist = (playerPos.x - car.x) * lane.direction;
      if (dist <= 0 || dist > leadDist) return;

      const screenY = Math.max(76, Math.min(viewHeight - 40, lane.centerCoord - cameraY));
      const slot = this.warnings[this.warningCount];
      slot.active = true;
      slot.edge = lane.direction === 1 ? "left" : "right";
      slot.coord = screenY;
      this.warningCount += 1;
    } else {
      if (Math.abs(playerPos.x - lane.centerCoord) > lane.width * 0.55) return;
      const dist = (playerPos.y - car.y) * lane.direction;
      if (dist <= 0 || dist > leadDist) return;

      const screenX = Math.max(40, Math.min(viewWidth - 40, lane.centerCoord - cameraX));
      const slot = this.warnings[this.warningCount];
      slot.active = true;
      slot.edge = lane.direction === 1 ? "top" : "bottom";
      slot.coord = screenX;
      this.warningCount += 1;
    }
  }
}

function laneIdxSafe(index: number): number {
  return Math.max(0, Math.min(ROAD_LANES.length - 1, index));
}
