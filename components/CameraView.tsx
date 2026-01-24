import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let currentStream: MediaStream | null = null;

    async function startCamera() {
      try {
        // We use the simple, proven constraint from the "Ugly" test
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }, // Prefer rear camera
          audio: false
        });

        currentStream = s;
        setStream(s);

        if (videoRef.current) {
          videoRef.current.srcObject = s;
          // Wait for data to load, then play
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().catch(e => console.error("Play error:", e));
          };
        }
      } catch (err: any) {
        console.error("Camera Error:", err);
        // Fallback: If rear camera fails, try ANY camera
        try {
          const sFallback = await navigator.mediaDevices.getUserMedia({ video: true });
          currentStream = sFallback;
          setStream(sFallback);
          if(videoRef.current) {
            videoRef.current.srcObject = sFallback;
            videoRef.current.play();
          }
        } catch (e) {
          setError("Could not access camera.");
        }
      }
    }

    startCamera();

    return () => {
      // Cleanup: Stop all tracks when component unmounts
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      // Create a temporary canvas for the capture
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        onCapture(dataUrl.split(',')[1]);
      }
    }
  };

  return (
      <div className="fixed inset-0 z-[60] bg-black flex flex-col">
        {/* 1. THE VIDEO LAYER (Absolute bottom) */}
        <div className="absolute inset-0 z-0">
          <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
          />
        </div>

        {/* 2. THE OVERLAY LAYER (Absolute top) */}
        <div className="absolute inset-0 z-10 flex flex-col justify-between pointer-events-none">

          {/* Header */}
          <div className="flex justify-between items-center p-4 bg-gradient-to-b from-black/60 to-transparent pointer-events-auto">
            <button
                onClick={onCancel}
                className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {error && (
                <div className="bg-red-500/80 text-white text-xs px-3 py-1 rounded-full backdrop-blur-md">
                  {error}
                </div>
            )}
          </div>

          {/* Center Scan Square (Visual Only) */}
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

          {/* Footer / Capture Button */}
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