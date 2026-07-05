import { rgba } from '../utils/colors.js';

/** Draws a single mathematical petal path. */
export class Petal {
  constructor(angle, width, height, color, curvature, layer) {
    this.angle = angle;
    this.width = width;
    this.height = height;
    this.color = color;
    this.curvature = curvature;
    this.layer = layer;
  }

  draw(ctx, bloomProgress, unfoldProgress) {
    const open = Math.max(0.02, bloomProgress);
    const stretch = 0.55 + open * 0.45;
    const spread = this.angle * (0.25 + unfoldProgress * 0.75);
    ctx.save();
    ctx.rotate(spread);
    ctx.scale(stretch, stretch);
    ctx.translate(0, -this.height * open * (0.42 + this.layer * 0.09));
    ctx.fillStyle = rgba(this.color, 0.72 + bloomProgress * 0.28);
    ctx.strokeStyle = rgba('#ffffff', 0.12);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(
      -this.width * this.curvature,
      -this.height * 0.3,
      -this.width * 0.58,
      -this.height * 0.82,
      0,
      -this.height
    );
    ctx.bezierCurveTo(
      this.width * 0.58,
      -this.height * 0.82,
      this.width * this.curvature,
      -this.height * 0.3,
      0,
      0
    );
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
