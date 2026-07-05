import { CONFIG } from '../config.js';
import { Easing } from '../utils/easing.js';
import { clamp } from '../utils/math.js';
import { mulberry32, randomRange } from '../utils/random.js';
import { Stem } from './stem.js';
import { Leaf } from './leaf.js';
import { Petal } from './petal.js';
import { Bud } from './bud.js';
import { BloomTimeline } from './bloom.js';
import { ParticleSystem } from '../effects/particles.js';
import { Glow } from '../effects/glow.js';

/** Independent stateful flower instance. */
export class Flower {
  constructor(position, type, settings, seed = Date.now()) {
    this.position = { ...position };
    this.type = type;
    this.settings = { ...settings };
    this.random = mulberry32(seed);
    this.age = 0;
    this.state = CONFIG.states.seed;
    this.scale = settings.flowerScale * randomRange(0.86, 1.14, this.random);
    this.rotation = randomRange(-0.18, 0.18, this.random);
    this.glowIntensity = 0;
    this.bloomProgress = 0;
    this.particleSystem = new ParticleSystem(this.random);
    this.hasBloomBurst = false;
    this.timeline = new BloomTimeline(CONFIG.flower.timings, settings.bloomSpeed, type.bloomTiming);
    this.stemLength = CONFIG.flower.baseStemLength * this.scale * randomRange(0.86, 1.16, this.random);
    this.stem = new Stem(
      this.position,
      this.stemLength,
      randomRange(-46, 46, this.random) * this.scale,
      type.stemThickness * this.scale,
      '#60c488'
    );
    this.leaves = this.createLeaves();
    this.petals = this.createPetals();
    this.bud = new Bud(type.bud);
  }

  createLeaves() {
    const leaves = [];
    const count = Math.min(CONFIG.flower.maxLeaves, Math.round(randomRange(1, 2, this.random)));
    for (let index = 0; index < count; index += 1) {
      leaves.push(new Leaf(
        randomRange(0.32, 0.68, this.random),
        index % 2 === 0 ? -1 : 1,
        randomRange(22, 38, this.random) * this.scale,
        randomRange(0.35, 0.85, this.random),
        '#4fb879',
        this.type.leafShape
      ));
    }
    return leaves;
  }

  createPetals() {
    const petals = [];
    const [minSize, maxSize] = this.type.petalSize;
    for (let layer = 0; layer < this.type.petalLayers; layer += 1) {
      const layerCount = Math.ceil(this.type.petalCount / this.type.petalLayers);
      for (let index = 0; index < layerCount; index += 1) {
        const angle = (Math.PI * 2 * index) / layerCount + layer * 0.21;
        const color = this.type.palette[(index + layer) % Math.max(1, this.type.palette.length - 1)];
        petals.push(new Petal(
          angle,
          randomRange(minSize * 0.82, minSize * 1.18, this.random) * this.scale,
          randomRange(maxSize * 0.84, maxSize * 1.16, this.random) * this.scale * (1 - layer * 0.08),
          color,
          this.type.petalCurvature,
          layer
        ));
      }
    }
    return petals;
  }

  update(delta, wind, bloomControl = 0) {
    this.age += delta;
    const progress = this.timeline.get(this.age);
    const availableBloom = clamp(Easing.easeOutBack(progress.bloom), 0, 1);
    const targetBloom = availableBloom * clamp(bloomControl, 0, 1);
    this.bloomProgress += (targetBloom - this.bloomProgress) * Math.min(1, delta * 8);
    this.updateState(progress);
    this.glowIntensity = clamp(this.bloomProgress, 0, 1) * this.settings.glowStrength;
    if (this.bloomProgress > 0.12 && !this.hasBloomBurst) {
      this.hasBloomBurst = true;
      this.particleSystem.emitBurst(
        this.stem.pointAt(1),
        this.type.palette,
        CONFIG.particles.bloomBurst * this.settings.particleCount * this.settings.magicIntensity,
        this.scale
      );
    }
    this.particleSystem.update(delta, wind);
  }

  updateState(progress) {
    if (this.age > CONFIG.flower.fadeAge) {
      this.state = CONFIG.states.fade;
    } else if (progress.complete && this.bloomProgress > 0.92) {
      this.state = CONFIG.states.fullBloom;
    } else if (this.bloomProgress > 0.01) {
      this.state = CONFIG.states.blooming;
    } else if (progress.bud > 0) {
      this.state = CONFIG.states.budForming;
    } else if (progress.leaves > 0) {
      this.state = CONFIG.states.leafGrowing;
    } else if (progress.stem > 0) {
      this.state = CONFIG.states.stemGrowing;
    } else if (progress.germinating > 0) {
      this.state = CONFIG.states.germinating;
    } else {
      this.state = CONFIG.states.seed;
    }
  }

  draw(ctx) {
    const progress = this.timeline.get(this.age);
    const stemProgress = Easing.easeInOutCubic(progress.stem);
    const leafProgress = Easing.easeOutCubic(progress.leaves);
    const budProgress = Easing.easeOutBack(progress.bud);
    const bloomProgress = clamp(this.bloomProgress, 0, 1.18);
    const tip = this.stem.pointAt(Math.max(0.02, stemProgress));

    Glow.draw(ctx, tip.x, tip.y, 86 * this.scale * this.settings.magicIntensity, this.type.palette[1], this.glowIntensity);
    this.drawSeed(ctx, progress.seed);
    this.stem.draw(ctx, stemProgress);
    for (const leaf of this.leaves) {
      leaf.draw(ctx, this.stem, leafProgress);
    }
    this.drawBloom(ctx, tip, budProgress, bloomProgress);
    this.particleSystem.draw(ctx);
  }

  drawSeed(ctx, progress) {
    const pulse = 1 + Math.sin(this.age * 12) * 0.12;
    ctx.save();
    ctx.fillStyle = this.type.palette[3] ?? '#f8c95a';
    ctx.globalAlpha = 0.4 + progress * 0.6;
    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, CONFIG.flower.seedRadius * pulse * this.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBloom(ctx, tip, budProgress, bloomProgress) {
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(this.rotation + Math.sin(this.age * 1.6) * 0.035 * this.settings.windStrength);
    const unfold = Easing.easeOutElastic(clamp(bloomProgress, 0, 1));
    if (bloomProgress > 0.01) {
      for (const petal of this.petals) {
        petal.draw(ctx, clamp(bloomProgress, 0, 1), unfold);
      }
      ctx.fillStyle = this.type.palette[this.type.palette.length - 1] ?? '#f8c95a';
      ctx.beginPath();
      ctx.arc(0, -8 * this.scale, 8 * this.scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (bloomProgress < 0.82) {
      this.bud.draw(ctx, tip, 16 * this.scale, Math.max(budProgress, 1 - bloomProgress));
    }
  }
}

/** Creates flowers with stable defaults. */
export class FlowerFactory {
  static create(position, type, settings) {
    const seed = Math.floor(position.x * 92821 + position.y * 71933 + performance.now());
    return new Flower(position, type, settings, seed);
  }
}
