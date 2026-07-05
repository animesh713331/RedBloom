/** requestAnimationFrame loop with normalized delta timing. */
export class AnimationLoop {
  constructor(callback) {
    this.callback = callback;
    this.frameId = 0;
    this.lastTime = 0;
    this.running = false;
    this.tick = this.tick.bind(this);
  }

  start() {
    if (this.running) {
      return;
    }
    this.running = true;
    this.lastTime = performance.now();
    this.frameId = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frameId);
  }

  tick(time) {
    if (!this.running) {
      return;
    }
    const delta = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;
    this.callback(delta, time / 1000);
    this.frameId = requestAnimationFrame(this.tick);
  }
}
