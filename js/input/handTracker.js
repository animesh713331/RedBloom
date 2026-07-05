import { CONFIG } from '../config.js';

/** MediaPipe Hands wrapper for index fingertip tracking. */
export class HandTracker {
  constructor(video, canvasEngine, options = {}) {
    this.video = video;
    this.canvasEngine = canvasEngine;
    this.onStatus = options.onStatus ?? (() => {});
    this.pointer = null;
    this.trackedHands = [];
    this.seedHand = null;
    this.bloomHand = null;
    this.mediaPipeHands = null;
    this.running = false;
    this.processing = false;
    this.lastSeenAt = 0;
    this.lastScanNoticeAt = 0;
    this.consecutiveErrors = 0;
    this.roleStability = {
      seed: 0,
      bloom: 0
    };
    this.process = this.process.bind(this);
  }

  async start() {
    if (!window.Hands) {
      this.onStatus('Loading hand tracking');
      await this.loadMediaPipe();
    }
    if (!window.Hands) {
      throw new Error('MediaPipe Hands did not load.');
    }
    this.mediaPipeHands = new window.Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });
    this.mediaPipeHands.setOptions({
      maxNumHands: 2,
      modelComplexity: 0,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6
    });
    this.mediaPipeHands.onResults((results) => this.handleResults(results));
    this.running = true;
    this.onStatus('Scanning for hands');
    this.process();
  }

  loadMediaPipe() {
    const sources = [
      'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js',
      'https://unpkg.com/@mediapipe/hands/hands.js'
    ];

    return new Promise((resolve, reject) => {
      let sourceIndex = 0;
      const trySource = () => {
        const script = document.createElement('script');
        script.src = sources[sourceIndex];
        script.async = true;
        const timeout = window.setTimeout(() => {
          script.remove();
          sourceIndex += 1;
          if (sourceIndex < sources.length) {
            trySource();
          } else {
            reject(new Error('MediaPipe Hands did not load.'));
          }
        }, 8000);

        script.addEventListener('load', () => {
          window.clearTimeout(timeout);
          resolve();
        }, { once: true });
        script.addEventListener('error', () => {
          window.clearTimeout(timeout);
          script.remove();
          sourceIndex += 1;
          if (sourceIndex < sources.length) {
            trySource();
          } else {
            reject(new Error('MediaPipe Hands did not load.'));
          }
        }, { once: true });
        document.head.append(script);
      };
      trySource();
    });
  }

  async process() {
    if (!this.running || !this.mediaPipeHands) {
      return;
    }

    if (this.processing || this.video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      requestAnimationFrame(this.process);
      return;
    }

    this.processing = true;
    try {
      await this.mediaPipeHands.send({ image: this.video });
      this.consecutiveErrors = 0;
    } catch (error) {
      this.consecutiveErrors += 1;
      this.pointer = null;
      if (this.consecutiveErrors === 1 || this.consecutiveErrors % 60 === 0) {
        this.onStatus(`Hand tracking error: ${error.message}`);
      }
    } finally {
      this.processing = false;
      requestAnimationFrame(this.process);
    }
  }

  handleResults(results) {
    const landmarksList = results.multiHandLandmarks ?? [];
    const handednessList = results.multiHandedness ?? [];
    const now = performance.now();
    this.trackedHands = landmarksList.map((landmarks, index) => this.createHandState(
      landmarks,
      handednessList[index],
      index
    ));

    this.seedHand = this.pickStrictRoleHand('Left', 'seed');
    this.bloomHand = this.pickStrictRoleHand('Right', 'bloom');
    this.pointer = this.seedHand?.indexTip ?? null;

    if (this.trackedHands.length === 0) {
      this.pointer = null;
      this.seedHand = null;
      this.bloomHand = null;
      if (now - this.lastScanNoticeAt > 2200) {
        this.onStatus('Scanning for hands');
        this.lastScanNoticeAt = now;
      }
      return;
    }

    if (now - this.lastSeenAt > 1400) {
      this.onStatus(this.getHandStatus());
    }
    this.lastSeenAt = now;
  }

  createHandState(landmarks, handedness, index) {
    const classification = this.getHandednessClassification(handedness);
    const label = classification?.label ?? `Hand ${index + 1}`;
    const score = classification?.score ?? 0;
    const indexTip = this.toScreenPoint(landmarks[8], 'seed');
    const thumbTip = this.toScreenPoint(landmarks[4], 'bloom');
    return {
      id: `${label}-${index}`,
      label,
      score,
      landmarks,
      handedness,
      indexTip,
      thumbTip,
      palmCenter: this.toScreenPoint(this.palmCenter(landmarks), 'palm'),
      stretch: this.calcPinchDistance(landmarks)
    };
  }

  toScreenPoint(point, source) {
    return {
      x: (1 - point.x) * this.canvasEngine.width,
      y: point.y * this.canvasEngine.height,
      source
    };
  }

  pickHand(label) {
    return this.trackedHands.find((hand) => hand.label === label) ?? null;
  }

  pickStrictRoleHand(label, role) {
    const candidate = this.trackedHands.find((hand) => (
      hand.label === label &&
      hand.score >= CONFIG.handTracking.minHandednessScore
    )) ?? null;

    if (!candidate) {
      this.roleStability[role] = 0;
      return null;
    }

    this.roleStability[role] += 1;
    if (this.roleStability[role] < CONFIG.handTracking.stableRoleFrames) {
      return null;
    }

    return candidate;
  }

  getHandednessClassification(handedness) {
    if (!handedness) {
      return null;
    }
    if (handedness.label) {
      return handedness;
    }
    return handedness[0] ?? handedness.classifications?.[0] ?? null;
  }

  calcPinchDistance(landmarks) {
    const thumb = landmarks[4];
    const index = landmarks[8];
    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const reference = Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y);
    if (reference < 0.01) {
      return 0;
    }
    const distance = Math.hypot(thumb.x - index.x, thumb.y - index.y);
    return Math.min(1, Math.max(0, (distance / reference - 0.15) * 1.6));
  }

  palmCenter(landmarks) {
    const ids = [0, 5, 9, 13, 17];
    const sum = ids.reduce((total, id) => ({
      x: total.x + landmarks[id].x,
      y: total.y + landmarks[id].y
    }), { x: 0, y: 0 });
    return {
      x: sum.x / ids.length,
      y: sum.y / ids.length
    };
  }

  getSeedPointer() {
    return this.seedHand?.indexTip ?? null;
  }

  getBloomGesture() {
    if (!this.bloomHand) {
      return {
        active: false,
        progress: 0,
        thumbTip: null,
        indexTip: null
      };
    }
    return {
      active: true,
      progress: this.bloomHand.stretch,
      thumbTip: this.bloomHand.thumbTip,
      indexTip: this.bloomHand.indexTip,
      label: this.bloomHand.label
    };
  }

  getHandStatus() {
    if (this.seedHand && this.bloomHand) {
      return 'Strict mode: left plants, right blooms';
    }
    if (this.seedHand) {
      return 'Strict left hand ready to plant';
    }
    if (this.bloomHand) {
      return 'Strict right hand blooming';
    }
    return 'Strict mode: show left hand to plant or right hand to bloom';
  }

  stop() {
    this.running = false;
    this.mediaPipeHands?.close?.();
  }
}
