import { CONFIG } from '../config.js';
import { rgba } from '../utils/colors.js';
import { distance } from '../utils/math.js';

/** Glowing fingertip trail that fades over time. */
export class Trail {
  constructor(settings) {
    this.settings = settings;
    this.points = [];
  }

  add(point) {
    const last = this.points[this.points.length - 1];
    if (last && distance(last, point) < CONFIG.trail.minDistance) {
      return;
    }
    this.points.push({
      x: point.x,
      y: point.y,
      age: 0
    });
  }

  update(delta) {
    const maxAge = CONFIG.trail.maxAge * this.settings.trailLength;
    for (let index = this.points.length - 1; index >= 0; index -= 1) {
      this.points[index].age += delta;
      if (this.points[index].age > maxAge) {
        this.points.splice(index, 1);
      }
    }
  }

  draw(ctx) {
    if (this.points.length < 2) {
      return;
    }
    const maxAge = CONFIG.trail.maxAge * this.settings.trailLength;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    for (let index = 1; index < this.points.length; index += 1) {
      const start = this.points[index - 1];
      const end = this.points[index];
      const life = 1 - end.age / maxAge;
      ctx.strokeStyle = rgba('#5ed7c6', life * 0.56 * this.settings.magicIntensity);
      ctx.lineWidth = CONFIG.trail.width * life;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}
