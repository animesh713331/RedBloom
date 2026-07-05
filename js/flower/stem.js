import { quadraticPoint } from '../utils/math.js';

/** Procedural stem grown along a quadratic Bezier curve. */
export class Stem {
  constructor(origin, length, curvature, thickness, color) {
    this.origin = origin;
    this.length = length;
    this.curvature = curvature;
    this.thickness = thickness;
    this.color = color;
    this.end = { x: origin.x + curvature * 0.24, y: origin.y - length };
    this.control = { x: origin.x + curvature, y: origin.y - length * 0.56 };
  }

  pointAt(progress) {
    return quadraticPoint(this.origin, this.control, this.end, progress);
  }

  draw(ctx, progress) {
    const steps = 28;
    ctx.save();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.origin.x, this.origin.y);
    for (let index = 1; index <= Math.max(1, Math.round(steps * progress)); index += 1) {
      const point = this.pointAt(index / steps);
      ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
