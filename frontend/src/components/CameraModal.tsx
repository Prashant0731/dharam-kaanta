import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { X, Camera, RotateCcw, Check } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (base64: string) => void;
  title: string;
}

export interface CameraModalMethods {
  start: () => Promise<void>;
}

export const CameraModal = forwardRef<CameraModalMethods, CameraModalProps>(
  ({ isOpen, onClose, onCapture, title }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [videoReady, setVideoReady] = useState(false);
    const [captured, setCaptured] = useState<string | null>(null);
    const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const startCamera = async () => {
      setIsLoading(true);
      setError(null);
      setVideoReady(false);
      try {
        // Try with specific constraints for mobile - iOS compatible
        const constraints = {
          video: { 
            facingMode: { ideal: facingMode },
            width: { ideal: 1280, min: 320, max: 1920 },
            height: { ideal: 720, min: 240, max: 1080 },
            frameRate: { ideal: 30, min: 15 }
          },
          audio: false,
        };
        
        let mediaStream;
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        } catch (constraintErr) {
          // Fallback to simpler constraints
          console.warn('Primary constraints failed, trying fallback:', constraintErr);
          const fallbackConstraints = {
            video: { facingMode: { ideal: facingMode } },
            audio: false,
          };
          mediaStream = await navigator.mediaDevices.getUserMedia(fallbackConstraints);
        }
        
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          // Wait for video to be ready - improved for iOS Safari
          await new Promise<void>((resolve) => {
            if (videoRef.current) {
              const onLoaded = async () => {
                if (videoRef.current) {
                  // Set up oncanplay handler
                  videoRef.current.oncanplay = () => { 
                    setVideoReady(true); 
                    resolve(); 
                  };
                  // Also set a shorter timeout in case oncanplay doesn't fire (iOS Safari)
                  setTimeout(() => { 
                    if (videoRef.current && videoRef.current.videoWidth > 0) {
                      setVideoReady(true); 
                    }
                    resolve(); 
                  }, 1000);
                  
                  // Try to play the video - crucial for iOS Safari
                  try {
                    await videoRef.current.play();
                  } catch (e) {
                    // play() might fail if not user gesture, but we have the gesture from the click
                    console.warn('Video play failed:', e);
                  }
                } else {
                  resolve();
                }
              };
              if (videoRef.current.readyState >= 1) {
                onLoaded();
              } else {
                videoRef.current.onloadedmetadata = onLoaded;
              }
            } else {
              resolve();
            }
          });
        }
        setCaptured(null);
        // videoReady is set in oncanplay callback or timeout
      } catch (err) {
        console.error('Camera access error:', err);
        let errorMessage = 'Camera access denied. Please allow camera permission.';
        if (err instanceof DOMException) {
          if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
            errorMessage = 'No camera found on this device.';
          } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            errorMessage = 'Camera permission denied. Please allow camera access in browser settings.';
          } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
            errorMessage = 'Camera is in use by another application.';
          } else if (err.name === 'OverconstrainedError') {
            // Try with simpler constraints
            try {
              const simpleConstraints = {
                video: { facingMode: { ideal: facingMode } },
                audio: false,
              };
              const mediaStream = await navigator.mediaDevices.getUserMedia(simpleConstraints);
              setStream(mediaStream);
              if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
              }
              setCaptured(null);
              setIsLoading(false);
              return;
            } catch {
              errorMessage = 'Camera does not support the requested resolution.';
            }
          }
        }
        setError(errorMessage);
        setTimeout(() => onClose(), 3000);
      } finally {
        setIsLoading(false);
      }
    };

    // Expose startCamera to parent for user gesture context
    useImperativeHandle(ref, () => ({
      start: startCamera,
    }), [startCamera]);

    const stopCamera = () => {
      setVideoReady(false);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    // Auto-start camera when modal opens (fallback for non-gesture cases)
    useEffect(() => {
      if (isOpen && !stream && !isLoading) {
        startCamera();
      } else if (!isOpen) {
        stopCamera();
      }
      return () => stopCamera();
    }, [isOpen, facingMode]);

    const switchCamera = () => {
      setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
    };

        const takePhoto = async () => {
      if (!videoRef.current || !canvasRef.current) return;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Check if video has a stream
      if (!video.srcObject) {
        setError('Camera stream not ready. Please wait...');
        setTimeout(() => setError(null), 2000);
        return;
      }
      
      // Check if video has actual dimensions
      const hasVideoData = video.readyState >= 1 && video.videoWidth > 0 && video.videoHeight > 0;
      if (!hasVideoData && !videoReady) {
        // Try to play if not already playing - this is crucial for iOS Safari
        if (video.paused) {
          await video.play().catch(() => {});
        }
        // Wait a bit for video to start playing
        await new Promise(resolve => setTimeout(resolve, 100));
        // Check again after waiting
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          setVideoReady(true);
        } else {
          setError('Camera not ready yet. Please wait...');
          setTimeout(() => setError(null), 2000);
          return;
        }
      }

      // Set canvas size to video size
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to base64
      try {
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setCaptured(dataUrl);
      } catch (err) {
        console.error('Capture failed:', err);
        setError('Failed to capture photo. Please try again.');
        setTimeout(() => setError(null), 2000);
      }
    };

    const retakePhoto = () => {
      setCaptured(null);
      setError(null);
    };

    const usePhoto = () => {
      if (captured) {
        onCapture(captured);
        onClose();
      }
    };

    if (!isOpen) return null;

    return (
      <div className='fixed inset-0 bg-black z-50 flex items-center justify-center p-4 animate-fade-in'>
        <div className='w-full max-w-2xl bg-black rounded-xl overflow-hidden'>
          {/* Header */}
          <div className='bg-navy-deep text-white px-4 py-3 flex items-center justify-between'>
            <h2 className='text-lg font-bold'>{title}</h2>
            <button
              onClick={onClose}
              className='bg-white/10 hover:bg-white/20 text-white w-8 h-8 rounded-lg flex items-center justify-center transition-colors'
              aria-label='Close camera'
              disabled={isLoading}
            >
              <X className='w-5 h-5' aria-hidden='true' />
            </button>
          </div>

          {/* Camera View / Captured Photo */}
          <div className='relative bg-black min-h-[400px] flex items-center justify-center'>
            {/* Live Video Stream */}
            {!captured && !isLoading && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                webkit-playsinline
                muted
                className='w-full h-[400px] object-cover'
                style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
              />
            )}

            {/* Captured Photo Preview */}
            {captured && (
              <img
                src={captured}
                alt='Captured photo'
                className='w-full h-[400px] object-contain bg-black'
              />
            )}

            {/* Canvas for capture (hidden) */}
            <canvas ref={canvasRef} className='hidden' />

            {/* Loading/Error State */}
            {(isLoading || !stream || !videoReady) && !captured && (
              <div className='text-white text-center p-8'>
                <div className='animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4' />
                <p>{isLoading ? 'Starting camera...' : !stream ? 'Camera access denied...' : !videoReady ? 'Preparing camera stream...' : 'Camera not available'}</p>
              </div>
            )}

            {error && (
              <div className='absolute bottom-4 left-4 right-4 bg-red-600/90 text-white px-4 py-2 rounded-lg text-center text-sm'>
                {error}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className='bg-slate-900 px-4 py-4 flex flex-col items-center gap-4'>
            {!captured ? (
              // Camera controls
              <div className='w-full max-w-md flex items-center justify-center gap-4'>
                <button
                  onClick={switchCamera}
                  className='bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors'
                  aria-label='Switch camera'
                  disabled={isLoading || !stream}
                >
                  <RotateCcw className='w-5 h-5' aria-hidden='true' />
                  <span>Switch</span>
                </button>
                <button
                  onClick={takePhoto}
                  className='bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl flex items-center gap-3 text-lg font-semibold transition-colors'
                  aria-label='Take photo'
                  disabled={isLoading || !stream}
                >
                  <Camera className='w-6 h-6' aria-hidden='true' />
                  <span>Capture</span>
                </button>
              </div>
            ) : (
              // Photo review controls
              <div className='w-full max-w-md flex items-center justify-center gap-4'>
                <button
                  onClick={retakePhoto}
                  className='bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 transition-colors'
                  aria-label='Retake photo'
                >
                  <RotateCcw className='w-5 h-5' aria-hidden='true' />
                  <span>Retake</span>
                </button>
                <button
                  onClick={usePhoto}
                  className='bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl flex items-center gap-3 text-lg font-semibold transition-colors'
                  aria-label='Use photo'
                >
                  <Check className='w-6 h-6' aria-hidden='true' />
                  <span>Use Photo</span>
                </button>
              </div>
            )}

            {/* Hint */}
            <p className='text-slate-400 text-sm text-center'>
              {captured ? 'Review your photo' : 'Position the vehicle/weight display in frame'}
            </p>
          </div>
        </div>
      </div>
    );
  }
);

CameraModal.displayName = 'CameraModal';

export default CameraModal;







