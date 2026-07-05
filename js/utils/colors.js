import { clamp, lerp } from './math.js';

export function hexToRgb(hex) {
  const normalized = hex.replace('#', '');
  const value = Number.parseInt(normalized.length === 3
    ? normalized.split('').map((char) => char + char).join('')
    : normalized, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255
  };
}

export function rgba(hex, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

export function mixHex(a, b, amount) {
  const left = hexToRgb(a);
  const right = hexToRgb(b);
  const r = Math.round(lerp(left.r, right.r, amount));
  const g = Math.round(lerp(left.g, right.g, amount));
  const bl = Math.round(lerp(left.b, right.b, amount));
  return `rgb(${r}, ${g}, ${bl})`;
}
