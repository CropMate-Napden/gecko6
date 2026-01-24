import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        // 1. SIMPLEST REQUEST: This is the exact logic that worked in the red screen test.
        stream = await navigator.mediaDevices.getUserMedia({
          video: true, // No fancy constraints, just give us video.
          audio: false
        });

        // 2. IMMEDIATE ATTACH: Link stream to video element
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // We don't wait for metadata here, we let the video tag handle it via autoPlay
        }
      } catch (err) {
        console.error("Camera Init Error:", err);
        setError("Camera access denied or unavailable.");
      }
    };

    startCamera();

    // Cleanup: Stop the camera when we close this component
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;

      // Create a temporary canvas to grab the frame
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        // High quality JPEG export
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
      // ROOT CONTAINER: Fixed full screen, black background
      <div className="fixed inset-0 z-[9999] bg-black flex flex-col">

        {/* -------------------------------------------------- */}
        {/* LAYER 1: THE VIDEO (First in DOM = Bottom Layer)   */}
        {/* -------------------------------------------------- */}
        <div className="absolute inset-0 w-full h-full">
          <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              // Object-cover ensures it fills the screen without stretching
              className="w-full h-full object-cover"
          />
        </div>

        {/* -------------------------------------------------- */}
        {/* LAYER 2: THE UI (Last in DOM = Top Layer)          */}
        {/* -------------------------------------------------- */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">

          {/* TOP BAR */}
          <div className="flex justify-between items-center p-6 bg-gradient-to-b from-black/80 to-transparent pointer-events-auto">
            <button
                onClick={onCancel}
                className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/20 active:scale-95 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {error && (
                <div className="bg-red-500/90 text-white px-4 py-2 rounded-lg text-sm font-medium backdrop-blur-sm">
                  {error}
                </div>
            )}
          </div>

          {/* CENTER SCANNER UI (Visual Only) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-80 sm:h-80">
            <div className="w-full h-full border border-white/30 rounded-xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
              {/* Scanner Corners */}
              <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl -mt-1 -ml-1"></div>
              <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl -mt-1 -mr-1"></div>
              <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl -mb-1 -ml-1"></div>
              <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-emerald-400 rounded-br-xl -mb-1 -mr-1"></div>

              {/* Helper Text */}
              <p className="absolute -bottom-12 w-full text-center text-white/90 font-medium drop-shadow-md tracking-wide">
                Position plant in frame
              </p>
            </div>
          </div>

          {/* BOTTOM BAR / SHUTTER */}
          <div className="p-10 flex justify-center items-center bg-gradient-to-t from-black/80 to-transparent pointer-events-auto">
            <button
                onClick={takePhoto}
                className="w-20 h-20 bg-white rounded-full border-4 border-gray-200 shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-100"
            >
              <div className="w-16 h-16 bg-white rounded-full border-2 border-black/10"></div>
            </button>
          </div>

        </div>
      </div>
  );
};

export default CameraView;