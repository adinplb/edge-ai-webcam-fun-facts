import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgpu';
import { isWebGPUSupported, validateModelMetadata, logError } from '../utils/common.js';

const MODEL_URL = '/model/model.json';
const METADATA_URL = '/model/metadata.json';
const INPUT_SIZE = 224;

export class DetectionService {
  constructor() {
    this.model = null;
    this.labels = [];
    this.config = { backend: null };
  }

  async setupBackend() {
    if (isWebGPUSupported()) {
      try {
        await tf.setBackend('webgpu');
        await tf.ready();
        this.config.backend = 'webgpu';
        return;
      } catch (error) {
        logError('DetectionService:webgpu', error);
      }
    }

    await tf.setBackend('webgl');
    await tf.ready();
    this.config.backend = 'webgl';
  }

  async loadModel(onProgress) {
    await this.setupBackend();

    const metadataResponse = await fetch(METADATA_URL);
    const metadata = await metadataResponse.json();

    if (!validateModelMetadata(metadata)) {
      throw new Error('Metadata model tidak valid');
    }

    this.labels = metadata.labels;
    this.model = await tf.loadLayersModel(MODEL_URL, {
      onProgress: (fraction) => onProgress?.(fraction),
    });
  }

  async predict(imageElement) {
    if (!this.isLoaded()) {
      throw new Error('Model belum dimuat');
    }

    const logits = tf.tidy(() => {
      const image = tf.browser
        .fromPixels(imageElement)
        .resizeBilinear([INPUT_SIZE, INPUT_SIZE])
        .toFloat()
        .div(127.5)
        .sub(1)
        .expandDims(0);

      return this.model.predict(image);
    });

    const probabilities = await logits.data();
    logits.dispose();

    let maxIndex = 0;
    for (let i = 1; i < probabilities.length; i++) {
      if (probabilities[i] > probabilities[maxIndex]) {
        maxIndex = i;
      }
    }

    const score = probabilities[maxIndex];

    return {
      className: this.labels[maxIndex],
      score,
      confidence: Math.round(score * 100),
      isValid: true,
    };
  }

  isLoaded() {
    return !!this.model && this.labels.length > 0;
  }
}
