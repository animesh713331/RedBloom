/** Procedural leaf drawn from Bezier curves. */
export class Leaf {
  constructor(anchorProgress, side, size, rotation, color, shape) {
    this.anchorProgress = anchorProgress;
    this.side = side;
    this.size = size;
    this.rotation = rotation;
    this.color = color;
    this.shape = shape;
  }

  draw(ctx, stem, progress) {
    if (progress <= 0) {
      return;
    }
    const anchor = stem.pointAt(this.anchorProgress);
    const scale = this.size * progress;
    ctx.save();
    ctx.translate(anchor.x, anchor.y);
    ctx.rotate(this.rotation * this.side);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(this.side * scale * 0.35, -scale * this.shape, this.side * scale * 1.12, -scale * 0.65, this.side * scale * 1.35, 0);
    ctx.bezierCurveTo(this.side * scale * 0.88, scale * 0.42, this.side * scale * 0.28, scale * 0.28, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(this.side * scale * 1.08, -scale * 0.04);
    ctx.stroke();
    ctx.restore();
  }
}
