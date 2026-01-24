import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        // 1. Try to get the "Environment" (Rear) camera first
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
            audio: false
          });
        } catch (err) {
          // 2. If that fails (e.g. on Desktop), fall back to ANY camera
          console.warn("Rear camera not found, trying default...");
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });
        }

        if (videoRef.current && stream) {
          videoRef.current.srcObject = stream;
          // We wait for the stream to actually play before showing the UI to avoid black flash
          videoRef.current.onplaying = () => setIsStreaming(true);
          await videoRef.current.play();
        }
      } catch (err: any) {
        console.error("Camera Error:", err);
        setError("Could not verify camera permissions.");
      }
    };

    startCamera();

    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  const captureImage = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onCapture(dataUrl.split(',')[1]);
      }
    }
  };

  return (
      // ROOT: High Z-Index, Black Background
      <div className="fixed inset-0 z-[100] bg-black text-white font-sans">

        {/* 1. VIDEO LAYER (Fullscreen Background) */}
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`min-w-full min-h-full object-cover transition-opacity duration-700 ${isStreaming ? 'opacity-100' : 'opacity-0'}`}
          />
          {/* Loading Spinner (Visible while waiting for video) */}
          {!isStreaming && !error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-4 border-white/20 border-t-emerald-500 rounded-full animate-spin"></div>
                <p className="text-sm font-medium tracking-widest uppercase text-white/50">Initializing</p>
              </div>
          )}
        </div>

        {/* 2. UI OVERLAY (Floating Glass Panels) */}
        <div className="absolute inset-0 flex flex-col justify-between p-6 pointer-events-none safe-area-inset">

          {/* TOP BAR */}
          <div className="flex justify-between items-start pointer-events-auto">
            <button
                onClick={onCancel}
                className="bg-black/20 backdrop-blur-lg border border-white/10 text-white rounded-full p-4 hover:bg-black/40 transition-all active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {error && (
                <div className="bg-red-500/90 backdrop-blur text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg max-w-[200px] text-center">
                  {error}
                </div>
            )}
          </div>

          {/* CENTER RETICLE (New Design) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 opacity-80 pointer-events-none">
            {/* Minimalist Corners */}
            <div className="absolute top-0 left-0 w-8 h-8 border-l-2 border-t-2 border-white"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2 border-white"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-l-2 border-b-2 border-white"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-r-2 border-b-2 border-white"></div>

            {/* Center Crosshair */}
            <div className="absolute top-1/2 left-1/2 w-4 h-4 -ml-2 -mt-2">
              <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/50"></div>
              <div className="absolute left-1/2 top-0 h-full w-[1px] bg-white/50"></div>
            </div>
          </div>

          {/* BOTTOM CONTROLS */}
          <div className="flex flex-col items-center space-y-8 pb-8 pointer-events-auto">
            <p className="text-white/80 text-sm font-medium drop-shadow-md bg-black/20 backdrop-blur-md px-4 py-1 rounded-full border border-white/5">
              Align crop within frame
            </p>

            <div className="flex items-center justify-between w-full max-w-xs px-8">
              {/* Spacer for layout balance */}
              <div className="w-10"></div>

              {/* Shutter Button */}
              <button
                  onClick={captureImage}
                  disabled={!isStreaming}
                  className="group relative flex items-center justify-center"
              >
                {/* Outer Ring */}
                <div className="w-20 h-20 rounded-full border-[3px] border-white transition-all duration-300 group-hover:scale-105 group-active:scale-95"></div>
                {/* Inner Circle */}
                <div className="absolute w-16 h-16 bg-white rounded-full transition-all duration-150 group-active:scale-90"></div>
              </button>

              {/* Spacer / Gallery Button Placeholder */}
              <div className="w-10"></div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default CameraView;