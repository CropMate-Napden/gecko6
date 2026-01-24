import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // We use this to trigger a re-render if camera fails
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let animationFrameId: number;
    let isMounted = true;

    async function startCamera() {
      try {
        // 1. Get the Raw Stream (Same logic as the working "Red Screen" test)
        stream = await navigator.mediaDevices.getUserMedia({
          video: true, // Simple request, works on all devices
          audio: false
        });

        if (!isMounted) return;

        // 2. Attach to the HIDDEN video element
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Wait for metadata to be ready
          videoRef.current.onloadedmetadata = () => {
            if (videoRef.current) {
              videoRef.current.play().catch(e => console.error("Play error:", e));
            }
          };
        }

      } catch (err) {
        console.error("Camera Error:", err);
        setError("Unable to access camera.");
      }
    }

    // 3. THE RENDER LOOP
    // This manually paints the video frames to the canvas 60 times a second.
    // It bypasses the CSS rendering bugs that hide standard <video> tags.
    const renderLoop = () => {
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Check if video is actually playing and has data
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          // Set canvas dimensions to match video stream (only needs to happen once ideally, but safe here)
          // We use the container's size to ensure full screen coverage
          const container = canvas.parentElement;
          if (container) {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
          }

          const ctx = canvas.getContext('2d');
          if (ctx) {
            // "Object-Cover" Logic for Canvas
            // We need to calculate how to draw the video so it fills the screen without stretching
            const videoRatio = video.videoWidth / video.videoHeight;
            const canvasRatio = canvas.width / canvas.height;

            let drawWidth, drawHeight, startX, startY;

            if (canvasRatio > videoRatio) {
              drawWidth = canvas.width;
              drawHeight = canvas.width / videoRatio;
              startX = 0;
              startY = (canvas.height - drawHeight) / 2;
            } else {
              drawWidth = canvas.height * videoRatio;
              drawHeight = canvas.height;
              startX = (canvas.width - drawWidth) / 2;
              startY = 0;
            }

            ctx.drawImage(video, startX, startY, drawWidth, drawHeight);
          }
        }
      }

      // Request next frame
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    startCamera();
    renderLoop();

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationFrameId);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (canvasRef.current) {
      // Just grab the current frame from the canvas
      const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.85);
      onCapture(dataUrl.split(',')[1]);
    }
  };

  return (
      <div className="fixed inset-0 z-[100] bg-black overflow-hidden">

        {/* 1. HIDDEN VIDEO SOURCE (Data only, not for display) */}
        <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className="hidden" // Completely remove from layout
        />

        {/* 2. VISIBLE CANVAS DISPLAY (The actual render) */}
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block"
        />

        {/* 3. UI OVERLAY */}
        <div className="absolute inset-0 z-20 flex flex-col justify-between pointer-events-none">

          {/* Header */}
          <div className="flex justify-between items-center p-4 bg-gradient-to-b from-black/60 to-transparent pointer-events-auto">
            <button
                onClick={onCancel}
                className="p-2 bg-white/20 rounded-full text-white hover:bg-white/30 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            {error && <span className="text-red-500 bg-black/50 px-2 py-1 rounded text-xs">{error}</span>}
          </div>

          {/* Center Scan Square */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-80 sm:h-80">
            <div className="w-full h-full border-2 border-white/40 rounded-lg relative shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 -mt-[2px] -ml-[2px]"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 -mt-[2px] -mr-[2px]"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 -mb-[2px] -ml-[2px]"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 -mb-[2px] -mr-[2px]"></div>
            </div>
            <p className="absolute -bottom-8 left-0 right-0 text-center text-white/80 text-sm font-medium drop-shadow-md">
              Position crop in frame
            </p>
          </div>

          {/* Footer */}
          <div className="p-8 flex justify-center items-center bg-gradient-to-t from-black/60 to-transparent pointer-events-auto">
            <button
                onClick={takePhoto}
                className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
            >
              <div className="w-16 h-16 rounded-full border-2 border-black/10"></div>
            </button>
          </div>
        </div>
      </div>
  );
};

export default CameraView;