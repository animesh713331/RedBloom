import { clamp } from '../utils/math.js';

/** Converts flower age into state-specific animation progress. */
export class BloomTimeline {
  constructor(timings, speed, typeTiming) {
    this.speed = speed;
    this.typeTiming = typeTiming;
    this.segments = [
      ['seed', timings.seed],
      ['germinating', timings.germinating],
      ['stem', timings.stem],
      ['leaves', timings.leaves],
      ['bud', timings.bud],
      ['bloom', timings.bloom * typeTiming]
    ];
    this.total = this.segments.reduce((sum, segment) => sum + segment[1], 0);
  }

  get(age) {
    let cursor = 0;
    const scaledAge = age * this.speed;
    const values = {};
    for (const [name, duration] of this.segments) {
      values[name] = clamp((scaledAge - cursor) / duration, 0, 1);
      cursor += duration;
    }
    values.complete = scaledAge >= this.total;
    values.total = this.total;
    return values;
  }
}
