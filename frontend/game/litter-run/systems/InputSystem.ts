import type { Vec2 } from "@shared/types/litter-run";

export class InputSystem {
  private keysDown = new Set<string>();
  private joystickVec: Vec2 = { x: 0, y: 0 };
  private isAttached = false;

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    const code = event.code;
    if (
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight" ||
      code === "Space"
    ) {
      event.preventDefault();
    }
    this.keysDown.add(code);
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    this.keysDown.delete(event.code);
  };

  private readonly handleBlur = (): void => {
    this.keysDown.clear();
    this.joystickVec = { x: 0, y: 0 };
  };

  public attach(): void {
    if (this.isAttached || typeof window === "undefined") return;
    this.isAttached = true;
    window.addEventListener("keydown", this.handleKeyDown, { passive: false });
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.handleBlur);
  }

  public detach(): void {
    if (!this.isAttached || typeof window === "undefined") return;
    this.isAttached = false;
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
    this.keysDown.clear();
    this.joystickVec = { x: 0, y: 0 };
  }

  public setJoystickVector(vec: Vec2): void {
    const mag = Math.hypot(vec.x, vec.y);
    if (mag > 1) {
      this.joystickVec = { x: vec.x / mag, y: vec.y / mag };
    } else {
      this.joystickVec = { x: vec.x, y: vec.y };
    }
  }

  /** Returns a unified analog input vector clamped to magnitude <= 1. */
  public getVector(): Vec2 {
    const joyMag = Math.hypot(this.joystickVec.x, this.joystickVec.y);
    if (joyMag > 0.05) {
      return this.joystickVec;
    }

    let x = 0;
    let y = 0;

    if (this.keysDown.has("KeyA") || this.keysDown.has("ArrowLeft")) x -= 1;
    if (this.keysDown.has("KeyD") || this.keysDown.has("ArrowRight")) x += 1;
    if (this.keysDown.has("KeyW") || this.keysDown.has("ArrowUp")) y -= 1;
    if (this.keysDown.has("KeyS") || this.keysDown.has("ArrowDown")) y += 1;

    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }

    return { x, y };
  }
}
