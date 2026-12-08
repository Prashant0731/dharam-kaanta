import { FC, useEffect, useRef, useState } from 'react';
import { X, Camera, RotateCcw, Check } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (base64: string) => void;
  title: string;
}

export const CameraModal: FC<CameraModalProps> = ({ isOpen, onClose, onCapture, title }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  // Start camera when modal opens
  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, facingMode]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCaptured(null);
    } catch (err) {
      console.error('Camera access denied:', err);
      alert('Camera access denied. Please allow camera permission.');
      onClose();
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to base64
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setCaptured(dataUrl);
  };

  const retakePhoto = () => {
    setCaptured(null);
  };

  const usePhoto = () => {
    if (captured) {
      onCapture(captured);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-black rounded-xl overflow-hidden">
        {/* Header */}
        <div className="bg-navy-deep text-white px-4 py-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="bg-white/10 hover:bg-white/20 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            aria-label="Close camera"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera View / Captured Photo */}
        <div className="relative bg-black min-h-[400px] flex items-center justify-center">
          {/* Live Video Stream */}
          {!captured && videoRef.current && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-[400px] object-cover"
              style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
            />
          )}

          {/* Captured Photo Preview */}
          {captured && (
            <img
              src={captured}
              alt="Captured photo"
              className="w-full h-[400px] object-contain bg-black"
            />
          )}

          {/* Canvas for capture (hidden) */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Loading/Error State */}
          {!stream && !captured && (
            <div className="text-white text-center p-8">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4" />
              <p>Starting camera...</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="bg-slate-900 px-4 py-4 flex flex-col items-center gap-4">
          {!captured ? (
            // Camera controls
            <div className="w-full max-w-md flex items-center justify-center gap-4">
              <button
                onClick={switchCamera}
                className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                aria-label="Switch camera"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Switch</span>
              </button>
              <button
                onClick={takePhoto}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl flex items-center gap-3 text-lg font-semibold transition-colors"
                aria-label="Take photo"
              >
                <Camera className="w-6 h-6" />
                <span>Capture</span>
              </button>
            </div>
          ) : (
            // Photo review controls
            <div className="w-full max-w-md flex items-center justify-center gap-4">
              <button
                onClick={retakePhoto}
                className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 transition-colors"
                aria-label="Retake photo"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Retake</span>
              </button>
              <button
                onClick={usePhoto}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl flex items-center gap-3 text-lg font-semibold transition-colors"
                aria-label="Use photo"
              >
                <Check className="w-6 h-6" />
                <span>Use Photo</span>
              </button>
            </div>
          )}

          {/* Hint */}
          <p className="text-slate-400 text-sm text-center">
            {captured ? 'Review your photo' : 'Position the vehicle/weight display in frame'}
          </p>
        </div>
      </div>
    </div>
  );
};
