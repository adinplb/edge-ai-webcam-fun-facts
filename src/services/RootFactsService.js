import { pipeline } from '@huggingface/transformers';
import { TONE_CONFIG } from '../utils/config.js';
import { isWebGPUSupported } from '../utils/common.js';

const MODEL_ID = 'Xenova/LaMini-Flan-T5-77M';

const TONE_INSTRUCTIONS = {
  normal: 'in a clear and informative way',
  funny: 'in a humorous and playful way',
  professional: 'in a formal, educational and professional tone',
  casual: 'in a casual, friendly, conversational way',
};

export class RootFactsService {
  constructor() {
    this.generator = null;
    this.isModelLoaded = false;
    this.isGenerating = false;
    this.config = null;
    this.currentBackend = null;
    this.currentTone = TONE_CONFIG.defaultTone;
  }

  async loadModel(onProgress) {
    this.currentBackend = isWebGPUSupported() ? 'webgpu' : 'wasm';

    this.generator = await pipeline('text2text-generation', MODEL_ID, {
      dtype: 'q4',
      device: this.currentBackend,
      progress_callback: (info) => {
        if (info.status === 'progress') {
          onProgress?.(info.progress);
        }
      },
    });

    this.isModelLoaded = true;
  }

  setTone(tone) {
    this.currentTone = tone;
  }

  async generateFacts(vegetableName) {
    if (!this.isReady()) {
      throw new Error('Model generative belum siap');
    }

    const style = TONE_INSTRUCTIONS[this.currentTone] || TONE_INSTRUCTIONS.normal;
    const prompt = `Write one short, interesting fun fact about ${vegetableName} vegetable ${style}. Keep it concise, one or two sentences.`;

    this.isGenerating = true;
    try {
      const output = await this.generator(prompt, {
        max_new_tokens: 150,
        temperature: 0.7,
        top_p: 0.9,
        do_sample: true,
      });

      return output[0].generated_text.trim();
    } finally {
      this.isGenerating = false;
    }
  }

  isReady() {
    return this.isModelLoaded && !!this.generator;
  }
}
