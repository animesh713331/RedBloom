import { CONFIG } from '../config.js';

/** Records a composited camera and canvas stream with MediaRecorder. */
export class Recorder {
  constructor(drawCanvas, video) {
    this.drawCanvas = drawCanvas;
    this.video = video;
    this.outputCanvas = document.createElement('canvas');
    this.outputCtx = this.outputCanvas.getContext('2d');
    this.mediaRecorder = null;
    this.chunks = [];
    this.blob = null;
    this.frameId = 0;
    this.recording = false;
    this.mimeType = this.getSupportedMimeType();
    this.compose = this.compose.bind(this);
  }

  getSupportedMimeType() {
    return CONFIG.recorder.preferredTypes.find((type) => window.MediaRecorder?.isTypeSupported(type)) || '';
  }

  start() {
    if (!window.MediaRecorder) {
      throw new Error('MediaRecorder is not available in this browser.');
    }
    this.outputCanvas.width = this.drawCanvas.width;
    this.outputCanvas.height = this.drawCanvas.height;
    const stream = this.outputCanvas.captureStream(CONFIG.recorder.fps);
    this.chunks = [];
    this.blob = null;
    this.recording = true;
    this.compose();
    this.mediaRecorder = new MediaRecorder(stream, this.mimeType ? { mimeType: this.mimeType } : undefined);
    this.mediaRecorder.addEventListener('dataavailable', (event) => {
      if (event.data.size > 0) {
        this.chunks.push(event.data);
      }
    });
    this.mediaRecorder.addEventListener('stop', () => {
      this.recording = false;
      cancelAnimationFrame(this.frameId);
      this.blob = new Blob(this.chunks, { type: this.mimeType || 'video/webm' });
    });
    this.mediaRecorder.start();
  }

  stop() {
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.stop();
    }
  }

  download() {
    if (!this.blob) {
      return;
    }
    const extension = this.blob.type.includes('mp4') ? 'mp4' : 'webm';
    const url = URL.createObjectURL(this.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `redbloom-${new Date().toISOString().replace(/[:.]/g, '-')}.${extension}`;
    link.click();
    URL.revokeObjectURL(url);
  }

  compose() {
    if (!this.recording) {
      return;
    }
    const ctx = this.outputCtx;
    const width = this.outputCanvas.width;
    const height = this.outputCanvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#09070c';
    ctx.fillRect(0, 0, width, height);
    if (this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      ctx.save();
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(this.video, 0, 0, width, height);
      ctx.restore();
    }
    ctx.drawImage(this.drawCanvas, 0, 0, width, height);
    this.frameId = requestAnimationFrame(this.compose);
  }
}
