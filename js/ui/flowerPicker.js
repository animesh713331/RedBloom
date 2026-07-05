import { FLOWER_TYPES } from '../flower/flowerTypes.js';

/** Flower type dropdown. */
export class FlowerPicker {
  constructor(select, onChange) {
    this.select = select;
    this.onChange = onChange;
    this.populate();
    this.select.addEventListener('change', () => this.onChange(this.select.value));
  }

  populate() {
    for (const [key, flower] of Object.entries(FLOWER_TYPES)) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = flower.label;
      this.select.append(option);
    }
  }
}
