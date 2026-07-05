import { CONFIG } from './js/config.js';
import { CanvasEngine } from './js/engine/canvas.js';
import { AnimationLoop } from './js/engine/animation.js';
import { Renderer } from './js/engine/renderer.js';
import { Camera } from './js/input/camera.js';
import { HandTracker } from './js/input/handTracker.js';
import { Trail } from './js/effects/trail.js';
import { FlowerEngine } from './js/flower/flowerEngine.js';
import { FlowerPicker } from './js/ui/flowerPicker.js';
import { SettingsPanel } from './js/ui/settings.js';
import { Toolbar } from './js/ui/toolbar.js';
import { Recorder } from './js/export/recorder.js';
import { ExportPanel } from './js/ui/exportPanel.js';
import { clamp, distance } from './js/utils/math.js';

const settings = { ...CONFIG.settings };
const dom = {
  canvas: document.querySelector('#gardenCanvas'),
  video: document.querySelector('#camera'),
  status: document.querySelector('#status'),
  cameraSource: document.querySelector('#cameraSource'),
  flowerType: document.querySelector('#flowerType'),
  settingsToggle: document.querySelector('#settingsToggle'),
  settingsPanel: document.querySelector('#settingsPanel'),
  recordToggle: document.querySelector('#recordToggle'),
  downloadRecording: document.querySelector('#downloadRecording'),
  clearGarden: document.querySelector('#clearGarden'),
  bloomSpeed: document.querySelector('#bloomSpeed'),
  flowerScale: document.querySelector('#flowerScale'),
  glowStrength: document.querySelector('#glowStrength'),
  particleCount: document.querySelector('#particleCount'),
  trailLength: document.querySelector('#trailLength'),
  windStrength: document.querySelector('#windStrength'),
  holdDuration: document.querySelector('#holdDuration'),
  magicIntensity: document.querySelector('#magicIntensity')
};

function setStatus(message) {
  dom.status.textContent = message;
}

const canvasEngine = new CanvasEngine(dom.canvas, dom.video);
const renderer = new Renderer(canvasEngine);
const camera = new Camera(dom.video);
const handTracker = new HandTracker(dom.video, canvasEngine, { onStatus: setStatus });
const trail = new Trail(settings);
const flowerEngine = new FlowerEngine(settings);
const recorder = new Recorder(dom.canvas, dom.video);

new FlowerPicker(dom.flowerType, (typeKey) => flowerEngine.setType(typeKey));
new SettingsPanel(settings, dom);
new Toolbar({
  settingsToggle: dom.settingsToggle,
  settingsPanel: dom.settingsPanel,
  clearButton: dom.clearGarden,
  onClear: () => {
    flowerEngine.clear();
    setStatus('Garden cleared');
  }
});
new ExportPanel({
  recordButton: dom.recordToggle,
  downloadButton: dom.downloadRecording,
  recorder,
  onStatus: setStatus
});

async function populateCameraSources() {
  const devices = await camera.listVideoInputs();
  const currentDeviceId = camera.getCurrentDeviceId();
  dom.cameraSource.replaceChildren();

  if (devices.length === 0) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Default camera';
    dom.cameraSource.append(option);
    return;
  }

  devices.forEach((device, index) => {
    const option = document.createElement('option');
    option.value = device.deviceId;
    option.textContent = device.label || `Camera ${index + 1}`;
    option.selected = device.deviceId === currentDeviceId;
    dom.cameraSource.append(option);
  });
}

async function switchCamera(deviceId) {
  try {
    await camera.start(deviceId);
    await populateCameraSources();
    const selected = dom.cameraSource.selectedOptions[0]?.textContent ?? 'selected camera';
    setStatus(`Using ${selected}`);
  } catch (error) {
    setStatus(`Could not switch camera: ${error.message}`);
  }
}

dom.cameraSource.addEventListener('change', () => {
  switchCamera(dom.cameraSource.value);
});

const gesture = {
  stablePoint: null,
  holdMs: 0,
  cooldownMs: 0
};

function updatePlantGesture(pointer, delta) {
  gesture.cooldownMs = Math.max(0, gesture.cooldownMs - delta * 1000);
  if (!pointer) {
    gesture.stablePoint = null;
    gesture.holdMs = 0;
    renderer.setPointer(null, 0);
    return;
  }

  trail.add(pointer);
  if (!gesture.stablePoint || distance(pointer, gesture.stablePoint) > CONFIG.gesture.holdRadius) {
    gesture.stablePoint = { x: pointer.x, y: pointer.y };
    gesture.holdMs = 0;
  } else {
    gesture.holdMs += delta * 1000;
  }

  const holdTarget = settings.holdDuration || CONFIG.gesture.holdDuration;
  const holdProgress = clamp(gesture.holdMs / holdTarget, 0, 1);
  renderer.setPointer(pointer, holdProgress);

  if (holdProgress >= 1 && gesture.cooldownMs <= 0) {
    flowerEngine.plant({ x: gesture.stablePoint.x, y: gesture.stablePoint.y });
    gesture.cooldownMs = CONFIG.gesture.plantCooldown;
    gesture.holdMs = 0;
    setStatus(`Planted ${dom.flowerType.selectedOptions[0].textContent}. Stretch right hand to open it`);
  }
}

async function bootCamera() {
  try {
    await camera.start();
    await populateCameraSources();
    setStatus('Camera ready');
    try {
      await handTracker.start();
    } catch (error) {
      setStatus(`Hand tracking unavailable: ${error.message}`);
    }
  } catch (error) {
    setStatus('Camera unavailable. Hand tracking requires camera access');
  }
}

const loop = new AnimationLoop((delta) => {
  const seedPointer = handTracker.getSeedPointer();
  const bloomGesture = handTracker.getBloomGesture();
  flowerEngine.setBloomControl(bloomGesture.active ? bloomGesture.progress : 0);
  updatePlantGesture(seedPointer, delta);
  renderer.setBloomGesture(bloomGesture);
  trail.update(delta);
  flowerEngine.update(delta);
  renderer.render({ flowerEngine, trail });
});

bootCamera();
loop.start();
