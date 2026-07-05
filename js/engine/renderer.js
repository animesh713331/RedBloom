/** Coordinates all drawing passes. */
export class Renderer {
  constructor(canvasEngine) {
    this.canvasEngine = canvasEngine;
    this.pointer = null;
    this.holdProgress = 0;
    this.bloomGesture = null;
  }

  setPointer(point, holdProgress) {
    this.pointer = point;
    this.holdProgress = holdProgress;
  }

  setBloomGesture(gesture) {
    this.bloomGesture = gesture;
  }

  render({ flowerEngine, trail }) {
    const { ctx } = this.canvasEngine;
    this.canvasEngine.clear();
    trail.draw(ctx);
    flowerEngine.draw(ctx);
    this.drawBloomGesture(ctx);
    this.drawPointer(ctx);
  }

  drawPointer(ctx) {
    if (!this.pointer) {
      return;
    }
    const radius = 20 + this.holdProgress * 8;
    ctx.save();
    ctx.translate(this.pointer.x, this.pointer.y);
    ctx.strokeStyle = `rgba(248, 201, 90, ${0.2 + this.holdProgress * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.holdProgress);
    ctx.stroke();
    ctx.fillStyle = `rgba(232, 79, 121, ${0.42 + this.holdProgress * 0.35})`;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5 + this.holdProgress * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBloomGesture(ctx) {
    if (!this.bloomGesture?.active || !this.bloomGesture.thumbTip || !this.bloomGesture.indexTip) {
      return;
    }
    const { thumbTip, indexTip, progress } = this.bloomGesture;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 2 + progress * 2;
    ctx.strokeStyle = `rgba(94, 215, 198, ${0.34 + progress * 0.5})`;
    ctx.shadowBlur = 12 + progress * 16;
    ctx.shadowColor = 'rgba(94, 215, 198, 0.75)';
    ctx.beginPath();
    ctx.moveTo(thumbTip.x, thumbTip.y);
    ctx.lineTo(indexTip.x, indexTip.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = `rgba(94, 215, 198, ${0.5 + progress * 0.38})`;
    ctx.beginPath();
    ctx.arc(thumbTip.x, thumbTip.y, 5 + progress * 4, 0, Math.PI * 2);
    ctx.arc(indexTip.x, indexTip.y, 5 + progress * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
