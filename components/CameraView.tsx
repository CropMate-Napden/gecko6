import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 1. Initialize Camera (Get the stream only)
  useEffect(() => {
    let currentStream: MediaStream | null = null;
    let isMounted = true;

    async function initCamera() {
      try {
        // We remove specific resolution constraints to prevent hardware failures
        const s = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment'
          },
          audio: false
        });

        if (isMounted) {
          currentStream = s;
          setStream(s);
        } else {
          // Component unmounted before stream was ready
          s.getTracks().forEach(t => t.stop());
        }
      } catch (err: any) {
        console.error("Camera Error:", err);
        if (isMounted) {
          setError(err.message || "Camera access denied");
        }
      }
    }

    initCamera();

    return () => {
      isMounted = false;
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // 2. Attach Stream to Video (React to stream state changes)
  useEffect(() => {
    if (!videoRef.current || !stream) return;

    const video = videoRef.current;
    video.srcObject = stream;

    // Attempt playback immediately
    video.play().catch(e => console.log("Play interrupted (normal during setup):", e));

  }, [stream]); // Re-run whenever stream is ready

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      // Ensure we capture exact video dimensions
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
      <div className="fixed inset-0 z-[60] bg-black">
        {/* Error State UI */}
        {error && (
            <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-red-900/80 text-white p-4 rounded-lg max-w-sm text-center backdrop-blur">
                <p className="font-bold">Camera Error</p>
                <p className="text-sm mt-1">{error}</p>
                <button onClick={onCancel} className="mt-4 px-4 py-2 bg-white text-black rounded text-sm font-medium">
                  Close
                </button>
              </div>
            </div>
        )}

        <div className="absolute inset-0 bg-black">
          <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="absolute inset-0 flex flex-col justify-between z-10">
          {/* Header */}
          <div className="flex justify-between items-center p-4 text-white bg-black/40 backdrop-blur-sm">
            <button onClick={onCancel} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <span className="font-medium text-lg">Analyze Crop</span>
            <div className="w-10"></div>
          </div>

          {/* Capture Area */}
          <div className="flex-1 flex flex-col justify-end items-center relative">
            {/* Viewfinder Overlay */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-60px)] aspect-square max-w-md pointer-events-none">
              <div className="w-full h-full border-2 border-white/50 rounded-lg relative">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 -mb-1 -mr-1"></div>
              </div>
            </div>

            <div className="w-full p-6 sm:p-8 flex justify-center items-center bg-black/40 backdrop-blur-sm">
              <button
                  onClick={takePhoto}
                  className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-full p-1 border-4 border-gray-400 hover:scale-105 active:scale-95 transition-transform shadow-lg"
              >
                <div className="w-full h-full bg-white rounded-full border-2 border-black/20"></div>
              </button>
            </div>
          </div>
        </div>
      </div>
  );
};

export default CameraView;