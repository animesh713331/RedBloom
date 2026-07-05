import { rgba } from '../utils/colors.js';

/** Expanding bud that appears before petals unfold. */
export class Bud {
  constructor(color) {
    this.color = color;
  }

  draw(ctx, position, radius, progress) {
    if (progress <= 0) {
      return;
    }
    const size = radius * (0.35 + progress * 0.65);
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.fillStyle = rgba(this.color, 0.9);
    ctx.strokeStyle = rgba('#ffffff', 0.16);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.25, size * 0.72, size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
