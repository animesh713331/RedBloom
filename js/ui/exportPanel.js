/** Connects recording controls to the recorder. */
export class ExportPanel {
  constructor({ recordButton, downloadButton, recorder, onStatus }) {
    this.recordButton = recordButton;
    this.downloadButton = downloadButton;
    this.recorder = recorder;
    this.onStatus = onStatus;
    this.recordButton.addEventListener('click', () => this.toggleRecording());
    this.downloadButton.addEventListener('click', () => this.recorder.download());
  }

  toggleRecording() {
    if (this.recorder.recording) {
      this.recorder.stop();
      this.recordButton.textContent = 'Start Recording';
      this.downloadButton.disabled = false;
      this.onStatus('Recording ready to download');
      return;
    }
    try {
      this.recorder.start();
      this.recordButton.textContent = 'Stop Recording';
      this.downloadButton.disabled = true;
      this.onStatus('Recording');
    } catch (error) {
      this.onStatus(error.message);
    }
  }
}
