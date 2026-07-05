import { FLOWER_TYPES } from './flowerTypes.js';
import { FlowerFactory } from './flowerFactory.js';

/** Manages all planted flowers. */
export class FlowerEngine {
  constructor(settings) {
    this.settings = settings;
    this.flowers = [];
    this.currentTypeKey = 'rose';
    this.bloomControl = 0;
  }

  setType(typeKey) {
    if (FLOWER_TYPES[typeKey]) {
      this.currentTypeKey = typeKey;
    }
  }

  plant(position) {
    const type = FLOWER_TYPES[this.currentTypeKey];
    const flower = FlowerFactory.create(position, type, this.settings);
    this.flowers.push(flower);
    return flower;
  }

  setBloomControl(progress) {
    this.bloomControl = Math.min(1, Math.max(0, progress));
  }

  update(delta) {
    const wind = this.settings.windStrength;
    for (const flower of this.flowers) {
      flower.update(delta, wind, this.bloomControl);
    }
  }

  draw(ctx) {
    for (const flower of this.flowers) {
      flower.draw(ctx);
    }
  }

  clear() {
    this.flowers.length = 0;
  }
}
