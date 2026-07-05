import { rgba } from '../utils/colors.js';

/** Draws radial bloom glows. */
export class Glow {
  static draw(ctx, x, y, radius, color, alpha) {
    if (alpha <= 0 || radius <= 0) {
      return;
    }
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, rgba(color, alpha * 0.72));
    gradient.addColorStop(0.42, rgba(color, alpha * 0.22));
    gradient.addColorStop(1, rgba(color, 0));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
