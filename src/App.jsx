import { useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import CameraSection from './components/CameraSection';
import InfoPanel from './components/InfoPanel';
import { useAppState } from './hooks/useAppState';
import { CameraService } from './services/CameraService';
import { DetectionService } from './services/DetectionService';
import { RootFactsService } from './services/RootFactsService';
import { APP_CONFIG, isValidDetection } from './utils/config';
import { createDelay, getCameraErrorMessage, logError } from './utils/common';

function App() {
  const { state, actions } = useAppState();
  const detectionCleanupRef = useRef(null);
  const isRunningRef = useRef(false);
  const [currentTone, setCurrentTone] = useState('normal');
  const visionProgressRef = useRef(0);
  const generativeProgressRef = useRef(0);

  // Inisialisasi layanan deteksi, kamera, dan generator fakta saat aplikasi dimuat
  useEffect(() => {
    const camera = new CameraService();
    const detector = new DetectionService();
    const generator = new RootFactsService();

    actions.setServices({ camera, detector, generator });

    const updateCombinedProgress = () => {
      const combined = visionProgressRef.current * 0.3 + generativeProgressRef.current * 0.7;
      actions.setModelStatus(`Menunggu Model... ${Math.round(combined)}%`);
    };

    Promise.all([
      detector.loadModel((fraction) => {
        visionProgressRef.current = fraction * 100;
        updateCombinedProgress();
      }),
      generator.loadModel((progress) => {
        generativeProgressRef.current = progress;
        updateCombinedProgress();
      }),
    ])
      .then(() => {
        actions.setModelStatus('Model AI Siap');
      })
      .catch((error) => {
        logError('App:loadModel', error);
        actions.setError('Gagal memuat model AI');
      });

    // Bersihkan sumber daya saat komponen ditinggalkan
    return () => {
      detectionCleanupRef.current?.();
      camera.stopCamera();
      detector.model?.dispose();
    };
  }, []);

  // Fungsi untuk menghentikan loop deteksi dan kamera
  const stopScanning = (camera) => {
    detectionCleanupRef.current?.();
    camera.stopCamera();
    isRunningRef.current = false;
    actions.setRunning(false);
  };

  // Fungsi untuk memulai loop deteksi
  const startDetectionLoop = (camera, detector, generator) => {
    let busy = false;

    const intervalId = setInterval(async () => {
      if (busy || !isRunningRef.current) return;
      if (!camera.isReady() || !detector.isLoaded()) return;

      busy = true;
      try {
        const result = await detector.predict(camera.video);

        if (isValidDetection(result)) {
          actions.setDetectionResult(result);
          actions.setAppState('analyzing');
          await createDelay(APP_CONFIG.analyzingDelay);

          if (!isRunningRef.current) return;

          actions.setFunFactData(null);
          actions.setAppState('result');

          try {
            const fact = await generator.generateFacts(result.className);
            if (isRunningRef.current) {
              actions.setFunFactData(fact);
            }
          } catch (error) {
            logError('App:generateFacts', error);
            if (isRunningRef.current) {
              actions.setFunFactData('error');
            }
          }

          // Hentikan kamera & loop setelah satu hasil didapat, agar hasil
          // sempat ditampilkan alih-alih langsung ditimpa oleh deteksi berikutnya.
          if (isRunningRef.current) {
            stopScanning(camera);
          }
        }
      } catch (error) {
        logError('App:predict', error);
      } finally {
        busy = false;
      }
    }, 1000 / camera.getFPS());

    detectionCleanupRef.current = () => {
      clearInterval(intervalId);
      detectionCleanupRef.current = null;
    };
  };

  // Fungsi untuk memulai dan menghentikan kamera
  const toggleCamera = async () => {
    const { camera, detector, generator } = state.services;
    if (!camera) return;

    if (isRunningRef.current) {
      stopScanning(camera);
      actions.resetResults();
      return;
    }

    try {
      await camera.startCamera();
      isRunningRef.current = true;
      actions.setRunning(true);
      actions.resetResults();
      startDetectionLoop(camera, detector, generator);
    } catch (error) {
      logError('App:toggleCamera', error);
      actions.setError(getCameraErrorMessage(error));
    }
  };

  // Fungsi untuk mengubah nada fakta yang dihasilkan
  const handleToneChange = (tone) => {
    state.services.generator?.setTone(tone);
    setCurrentTone(tone);
  };

  // Fungsi untuk menyalin fakta ke clipboard
  const handleCopyFact = async () => {
    if (!state.funFactData || state.funFactData === 'error') return;
    try {
      await navigator.clipboard.writeText(state.funFactData);
    } catch (error) {
      logError('App:copyFact', error);
    }
  };

  return (
    <div className="app-container">
      <Header modelStatus={state.modelStatus} />

      <main className="main-content">
        <CameraSection
          isRunning={state.isRunning}
          onToggleCamera={toggleCamera}
          onToneChange={handleToneChange}
          services={state.services}
          modelStatus={state.modelStatus}
          error={state.error}
          currentTone={currentTone}
        />

        <InfoPanel
          appState={state.appState}
          detectionResult={state.detectionResult}
          funFactData={state.funFactData}
          error={state.error}
          onCopyFact={handleCopyFact}
        />
      </main>

      <footer className="footer">
        <p>Powered by TensorFlow.js & Transformers.js</p>
      </footer>

      {state.error && (
        <div style={{
          position: 'fixed',
          bottom: '1rem',
          left: '50%',
          transform: 'translateX(-50%)',
          maxWidth: '380px',
          padding: '0.875rem 1rem',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: 'var(--radius-md)',
          color: '#991b1b',
          fontSize: '0.8125rem',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          zIndex: 1000
        }}>
          <strong>Error:</strong> {state.error}
          <button
            onClick={() => actions.setError(null)}
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              border: 'none',
              fontSize: '1.25rem',
              cursor: 'pointer',
              color: '#991b1b',
              padding: 0,
              lineHeight: 1
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
