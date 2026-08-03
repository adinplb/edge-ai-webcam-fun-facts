export class CameraService {
  constructor() {
    this.stream = null;
    this.video = null;
    this.canvas = null;
    this.config = { fps: 30, cameraType: 'default' };
  }

  setVideoElement(videoElement) {
    this.video = videoElement;
  }

  setCanvasElement(canvasElement) {
    this.canvas = canvasElement;
  }

  async loadCameras() {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((device) => device.kind === 'videoinput');
  }

  getConstraints(cameraType) {
    const facingMode = cameraType === 'front' ? 'user' : 'environment';
    return {
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
      audio: false,
    };
  }

  async startCamera(cameraType = this.config.cameraType) {
    this.stopCamera();
    this.config.cameraType = cameraType;

    const constraints = this.getConstraints(cameraType);
    this.stream = await navigator.mediaDevices.getUserMedia(constraints);

    if (this.video) {
      this.video.srcObject = this.stream;
      await this.video.play();
    }

    return this.stream;
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
  }

  setFPS(fps) {
    this.config.fps = fps;
  }

  getFPS() {
    return this.config.fps;
  }

  isActive() {
    return !!this.stream && this.stream.active;
  }

  isReady() {
    return !!this.video && this.video.readyState >= 2;
  }
}
