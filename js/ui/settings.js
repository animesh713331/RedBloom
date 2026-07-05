/** Binds settings sliders to a shared settings object. */
export class SettingsPanel {
  constructor(settings, controls) {
    this.settings = settings;
    this.controls = controls;
    this.bindRange('bloomSpeed', Number);
    this.bindRange('flowerScale', Number);
    this.bindRange('glowStrength', Number);
    this.bindRange('particleCount', Number);
    this.bindRange('trailLength', Number);
    this.bindRange('windStrength', Number);
    this.bindRange('holdDuration', Number);
    this.bindRange('magicIntensity', Number);
  }

  bindRange(key, transform) {
    const input = this.controls[key];
    input.value = this.settings[key];
    input.addEventListener('input', () => {
      this.settings[key] = transform(input.value);
    });
  }
}
