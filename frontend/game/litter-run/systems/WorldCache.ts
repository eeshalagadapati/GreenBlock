import {
  BUILDINGS,
  PALETTE,
  ROAD_CROSS_WIDTH,
  ROAD_CROSS_X,
  ROAD_MAIN_HEIGHT,
  ROAD_MAIN_Y,
  SIDEWALK_WIDTH,
  TREES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  ZEBRA_CROSSINGS,
} from "@frontend/game/litter-run/config";

/**
 * Pre-renders the static 3000x3000 cartoon city map onto an offscreen canvas
 * so each frame only blits the visible camera slice at 60fps.
 */
export function buildWorldCacheCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // 1. Grass base with subtle lawn stripes
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  ctx.fillStyle = PALETTE.grassStripe;
  for (let x = 0; x < WORLD_WIDTH; x += 120) {
    ctx.fillRect(x, 0, 60, WORLD_HEIGHT);
  }

  // 2. Sidewalks
  ctx.fillStyle = PALETTE.sidewalk;
  ctx.fillRect(
    0,
    ROAD_MAIN_Y - SIDEWALK_WIDTH,
    WORLD_WIDTH,
    ROAD_MAIN_HEIGHT + SIDEWALK_WIDTH * 2,
  );
  ctx.fillRect(
    ROAD_CROSS_X - SIDEWALK_WIDTH,
    0,
    ROAD_CROSS_WIDTH + SIDEWALK_WIDTH * 2,
    WORLD_HEIGHT,
  );

  // Subtle sidewalk paving lines
  ctx.strokeStyle = PALETTE.sidewalkTile;
  ctx.lineWidth = 2;
  for (let x = 0; x <= WORLD_WIDTH; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, ROAD_MAIN_Y - SIDEWALK_WIDTH);
    ctx.lineTo(x, ROAD_MAIN_Y + ROAD_MAIN_HEIGHT + SIDEWALK_WIDTH);
    ctx.stroke();
  }
  for (let y = 0; y <= WORLD_HEIGHT; y += 80) {
    ctx.beginPath();
    ctx.moveTo(ROAD_CROSS_X - SIDEWALK_WIDTH, y);
    ctx.lineTo(ROAD_CROSS_X + ROAD_CROSS_WIDTH + SIDEWALK_WIDTH, y);
    ctx.stroke();
  }

  // 3. Road curbs
  ctx.fillStyle = PALETTE.curb;
  ctx.fillRect(0, ROAD_MAIN_Y - 10, WORLD_WIDTH, ROAD_MAIN_HEIGHT + 20);
  ctx.fillRect(ROAD_CROSS_X - 10, 0, ROAD_CROSS_WIDTH + 20, WORLD_HEIGHT);

  // 4. Asphalt roads
  ctx.fillStyle = PALETTE.road;
  ctx.fillRect(0, ROAD_MAIN_Y, WORLD_WIDTH, ROAD_MAIN_HEIGHT);
  ctx.fillRect(ROAD_CROSS_X, 0, ROAD_CROSS_WIDTH, WORLD_HEIGHT);

  // Subtle edge shading inside road
  ctx.strokeStyle = PALETTE.roadEdge;
  ctx.lineWidth = 6;
  ctx.strokeRect(0, ROAD_MAIN_Y, WORLD_WIDTH, ROAD_MAIN_HEIGHT);
  ctx.strokeRect(ROAD_CROSS_X, 0, ROAD_CROSS_WIDTH, WORLD_HEIGHT);

  // 5. Dashed yellow center lane markings
  ctx.strokeStyle = PALETTE.laneYellow;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.setLineDash([42, 34]);

  const hCenterY = ROAD_MAIN_Y + ROAD_MAIN_HEIGHT / 2;
  ctx.beginPath();
  ctx.moveTo(0, hCenterY);
  ctx.lineTo(ROAD_CROSS_X - 60, hCenterY);
  ctx.moveTo(ROAD_CROSS_X + ROAD_CROSS_WIDTH + 60, hCenterY);
  ctx.lineTo(WORLD_WIDTH, hCenterY);
  ctx.stroke();

  const vCenterX = ROAD_CROSS_X + ROAD_CROSS_WIDTH / 2;
  ctx.beginPath();
  ctx.moveTo(vCenterX, 0);
  ctx.lineTo(vCenterX, ROAD_MAIN_Y - 60);
  ctx.moveTo(vCenterX, ROAD_MAIN_Y + ROAD_MAIN_HEIGHT + 60);
  ctx.lineTo(vCenterX, WORLD_HEIGHT);
  ctx.stroke();
  ctx.setLineDash([]);

  // 6. Safe-zone zebra crossings (aligned 1:1 with ZEBRA_CROSSINGS hitboxes)
  ctx.fillStyle = PALETTE.crosswalk;
  for (const c of ZEBRA_CROSSINGS) {
    // Subtle soft safe-zone tint
    ctx.fillStyle = "rgba(210, 239, 99, 0.14)";
    ctx.fillRect(c.x, c.y, c.width, c.height);

    // Crisp zebra stripes
    ctx.fillStyle = PALETTE.crosswalk;
    const stripeCount = 7;
    const stripeGap = c.height / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillRect(c.x + 8, c.y + i * stripeGap + 14, c.width - 16, stripeGap - 28);
    }
  }

  // 7. Decorative buildings with rounded roofs & shadows
  for (const b of BUILDINGS) {
    ctx.fillStyle = PALETTE.shadow;
    ctx.beginPath();
    ctx.roundRect(b.x + 14, b.y + 18, b.width, b.height, 26);
    ctx.fill();

    ctx.fillStyle = b.trimColor;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.width, b.height, 24);
    ctx.fill();

    ctx.fillStyle = b.roofColor;
    ctx.beginPath();
    ctx.roundRect(b.x + 10, b.y + 10, b.width - 20, b.height - 20, 18);
    ctx.fill();

    // Skylight / AC rooftop accents
    ctx.fillStyle = b.accentColor;
    ctx.beginPath();
    ctx.roundRect(b.x + 34, b.y + 34, 72, 48, 12);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(b.x + b.width - 84, b.y + b.height - 76, 44, 44, 10);
    ctx.fill();
  }

  // 8. Decorative trees
  for (const t of TREES) {
    ctx.fillStyle = PALETTE.shadow;
    ctx.beginPath();
    ctx.arc(t.x + 8, t.y + 10, t.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = t.hue;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = t.highlight;
    ctx.beginPath();
    ctx.arc(
      t.x - t.radius * 0.25,
      t.y - t.radius * 0.25,
      t.radius * 0.52,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  // Soft outer border fence line
  ctx.strokeStyle = "#166534";
  ctx.lineWidth = 20;
  ctx.strokeRect(10, 10, WORLD_WIDTH - 20, WORLD_HEIGHT - 20);

  return canvas;
}
