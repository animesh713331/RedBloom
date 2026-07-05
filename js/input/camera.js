/** Starts and owns the webcam stream. */
export class Camera {
  constructor(video) {
    this.video = video;
    this.stream = null;
    this.deviceId = '';
  }

  async start(deviceId = this.deviceId) {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera is not available in this browser.');
    }
    this.stop();
    this.deviceId = deviceId;
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: this.getVideoConstraints(deviceId),
      audio: false
    });
    this.video.srcObject = this.stream;
    await this.video.play();
    return this.stream;
  }

  getVideoConstraints(deviceId) {
    const base = {
      width: { ideal: 1280 },
      height: { ideal: 720 }
    };
    if (deviceId) {
      return {
        ...base,
        deviceId: { exact: deviceId }
      };
    }
    return {
      ...base,
      facingMode: 'user'
    };
  }

  async listVideoInputs() {
    if (!navigator.mediaDevices?.enumerateDevices) {
      return [];
    }
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((device) => device.kind === 'videoinput');
  }

  getCurrentDeviceId() {
    return this.stream?.getVideoTracks()[0]?.getSettings().deviceId ?? this.deviceId;
  }

  stop() {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
  }
}
