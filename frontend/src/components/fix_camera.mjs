import fs from 'fs';
let c = fs.readFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/components/CameraModal.tsx', 'utf8');

// Fix 1: Improve the video readiness check in takePhoto
c = c.replace(
  \// Check if video has a stream and is ready
      if (!video.srcObject || !videoReady) {
        setError('Camera stream not ready. Please wait...');
        setTimeout(() => setError(null), 2000);
        return;
      }
      if (video.videoWidth === 0 || video.videoHeight === 0 || video.readyState < 2) {
        setError('Camera not ready yet. Please wait...');
        setTimeout(() => setError(null), 2000);
        return;
      }\,
  \// Check if video has a stream and is ready - more lenient check
      if (!video.srcObject) {
        setError('Camera stream not ready. Please wait...');
        setTimeout(() => setError(null), 2000);
        return;
      }
      // Use readyState >= 2 (HAVE_CURRENT_DATA) as primary check, fallback to videoReady
      if (video.readyState < 2 && !videoReady) {
        // Try to play if not already playing
        if (video.paused) {
          video.play().catch(() => {});
        }
        setError('Camera not ready yet. Please wait...');
        setTimeout(() => setError(null), 2000);
        return;
      }\
);

// Fix 2: Improve the startCamera function - add better error handling and fallback
c = c.replace(
  \const startCamera = async () => {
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
        
        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          // Wait for video to be ready
          await new Promise<void>((resolve) => {
            if (videoRef.current) {
              videoRef.current.onloadedmetadata = () => {
                videoRef.current!.oncanplay = () => { setVideoReady(true); };
                videoRef.current!.play().then(() => resolve()).catch(() => resolve());
              };
            } else {
              resolve();
            }
          });
        }
        setCaptured(null);
        // videoReady is set in oncanplay callback, not here
      } catch (err) {\,
  \const startCamera = async () => {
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
          // Wait for video to be ready
          await new Promise<void>((resolve) => {
            if (videoRef.current) {
              const onLoaded = () => {
                if (videoRef.current) {
                  videoRef.current.oncanplay = () => { setVideoReady(true); resolve(); };
                  // Also set a timeout in case oncanplay doesn't fire
                  setTimeout(() => { if (!videoReady) { setVideoReady(true); resolve(); } }, 3000);
                  videoRef.current.play().catch(() => resolve());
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
      } catch (err) {\
);

fs.writeFileSync('C:/Users/prash/Desktop/NITIN/TL/frontend/src/components/CameraModal.tsx', c);
console.log('CameraModal fixed successfully');
