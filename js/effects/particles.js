import { CONFIG } from '../config.js';
import { rgba } from '../utils/colors.js';
import { randomRange, choose } from '../utils/random.js';

/** Procedural particle system for glow, dust, sparkles, and petals. */
export class ParticleSystem {
  constructor(random = Math.random) {
    this.random = random;
    this.particles = [];
  }

  emitBurst(origin, palette, amount, scale = 1) {
    const count = Math.min(CONFIG.particles.maxPerFlower - this.particles.length, Math.round(amount));
    for (let index = 0; index < count; index += 1) {
      const angle = randomRange(-Math.PI, Math.PI, this.random);
      const speed = randomRange(14, 88, this.random) * scale;
      this.particles.push({
        x: origin.x,
        y: origin.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randomRange(8, 36, this.random),
        age: 0,
        lifetime: randomRange(0.75, 1.8, this.random),
        radius: randomRange(1.2, 4.2, this.random) * scale,
        rotation: randomRange(-Math.PI, Math.PI, this.random),
        spin: randomRange(-2.5, 2.5, this.random),
        color: choose(palette, this.random),
        kind: this.random() > 0.72 ? 'petal' : 'spark'
      });
    }
  }

  update(delta, wind) {
    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index];
      particle.age += delta;
      if (particle.age >= particle.lifetime) {
        this.particles.splice(index, 1);
        continue;
      }
      particle.vx += wind * delta * 18;
      particle.vy += CONFIG.particles.gravity * delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.rotation += particle.spin * delta;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const particle of this.particles) {
      const life = 1 - particle.age / particle.lifetime;
      ctx.save();
      ctx.globalAlpha = Math.max(0, life);
      ctx.fillStyle = rgba(particle.color, life);
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      if (particle.kind === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, particle.radius * 0.75, particle.radius * 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, particle.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
