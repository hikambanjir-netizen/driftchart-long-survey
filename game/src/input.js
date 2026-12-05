// Driftchart — keyboard and mouse state, gathered in one place so the game
// loop reads a single plain input object each frame.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, down: false, clicked: null };
    this.canvas = canvas;
    window.addEventListener("keydown", (event) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) event.preventDefault();
      this.keys.add(event.code);
      if (event.code === "KeyR") this.restartWanted = true;
      if (event.code === "KeyP") this.pauseWanted = true;
      if (event.code === "KeyM") this.muteWanted = true;
      if (event.code === "Enter") this.startWanted = true;
    });
    window.addEventListener("keyup", (event) => this.keys.delete(event.code));
    canvas.addEventListener("mousemove", (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    });
    canvas.addEventListener("mousedown", (event) => {
      this.mouse.down = true;
      const rect = canvas.getBoundingClientRect();
      this.mouse.clicked = {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      };
    });
    window.addEventListener("mouseup", () => { this.mouse.down = false; });
    this.restartWanted = false;
    this.pauseWanted = false;
    this.muteWanted = false;
    this.startWanted = false;
  }

  read(shipAngle) {
    const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
    const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");
    return {
      turn: (right ? 1 : 0) - (left ? 1 : 0),
      thrust: this.keys.has("KeyW") || this.keys.has("ArrowUp") || this.mouse.down,
      brake: this.keys.has("KeyS") || this.keys.has("ArrowDown"),
      scan: this.keys.has("KeyE") || this.keys.has("Space"),
      aimAngle: null,
      shipAngle,
    };
  }

  takeClick() {
    const click = this.mouse.clicked;
    this.mouse.clicked = null;
    return click;
  }
}
