export const CONFIG = Object.freeze({
  canvas: {
    maxDevicePixelRatio: 2,
    clearAlpha: 0
  },
  gesture: {
    holdRadius: 16,
    holdDuration: 650,
    plantCooldown: 420,
    lostPointerTimeout: 180
  },
  handTracking: {
    minHandednessScore: 0.72,
    stableRoleFrames: 4
  },
  trail: {
    maxAge: 0.86,
    minDistance: 3,
    width: 18
  },
  recorder: {
    fps: 60,
    preferredTypes: [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4'
    ]
  },
  flower: {
    seedRadius: 4,
    baseStemLength: 142,
    maxLeaves: 2,
    fadeAge: 28,
    timings: {
      seed: 0.2,
      germinating: 0.32,
      stem: 1.28,
      leaves: 0.62,
      bud: 0.7,
      bloom: 1.65
    }
  },
  particles: {
    maxPerFlower: 170,
    bloomBurst: 26,
    trailEmission: 1,
    gravity: -7
  },
  settings: {
    bloomSpeed: 1,
    flowerScale: 1,
    glowStrength: 1,
    particleCount: 1,
    trailLength: 1,
    windStrength: 0.35,
    holdDuration: 650,
    magicIntensity: 1
  },
  states: Object.freeze({
    idle: 'IDLE',
    seed: 'SEED',
    germinating: 'GERMINATING',
    stemGrowing: 'STEM_GROWING',
    leafGrowing: 'LEAF_GROWING',
    budForming: 'BUD_FORMING',
    blooming: 'BLOOMING',
    fullBloom: 'FULL_BLOOM',
    fade: 'FADE'
  })
});
