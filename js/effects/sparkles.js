import { randomRange } from '../utils/random.js';

/** Adds star-like points without image assets. */
export function drawSparkle(ctx, x, y, size, alpha, color) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.restore();
}

export function sparkleOffset(random) {
  return {
    x: randomRange(-4, 4, random),
    y: randomRange(-4, 4, random)
  };
}
