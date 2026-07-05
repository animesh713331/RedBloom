/** General app toolbar interactions. */
export class Toolbar {
  constructor({ settingsToggle, settingsPanel, clearButton, onClear }) {
    this.settingsToggle = settingsToggle;
    this.settingsPanel = settingsPanel;
    this.clearButton = clearButton;
    this.onClear = onClear;
    this.settingsToggle.addEventListener('click', () => this.toggleSettings());
    this.clearButton.addEventListener('click', () => this.onClear());
  }

  toggleSettings() {
    const isOpen = this.settingsPanel.classList.toggle('is-open');
    this.settingsToggle.setAttribute('aria-expanded', String(isOpen));
  }
}
