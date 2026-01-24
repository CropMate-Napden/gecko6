import { div } from "framer-motion/client";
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
        // Simple, proven camera request
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch (err: any) {
        console.error("Camera Error:", err);
        setError("Camera access denied. Please check permissions.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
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
      // 1. FULL SCREEN BACKDROP 2
      // bg-black/80 covers the "black line" and everything else behind the modal
      // z-[100] ensures it is on top of everything
      <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">

        {/* 2. RESPONSIVE CARD CONTAINER */}
        {/* w-full + max-w-lg: Morphs to fit mobile width, but stops getting too big on desktop */}
        <div className="relative w-full max-w-md sm:max-w-lg bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

          {/* Header */}
          <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900 z-10">
            <span className="text-white font-medium">Scan Crop</span>
            <button
                onClick={onCancel}
                className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 3. ADAPTIVE CAMERA AREA */}
          {/* aspect-[3/4] is taller for mobile phones */}
          {/* sm:aspect-square or [4/3] is better for desktop monitors */}
          <div className="relative w-full aspect-[3/4] sm:aspect-[4/3] bg-black overflow-hidden group">
            {error ? (
                <div className="absolute inset-0 flex items-center justify-center text-red-400 p-4 text-center">
                  {error}
                </div>
            ) : (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    // object-cover removes black bars inside the video feed
                    className="w-full h-full object-cover"
                />
            )}

            {/* Minimal Overlay Guide */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-64 h-64 border border-white/30 rounded-lg relative shadow-[0_0_0_9999px_rgba(0,0,0,0.3)]">
                <div className="absolute top-0 left-0 w-4 h-4 border-l-2 border-t-2 border-white"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-r-2 border-t-2 border-white"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-l-2 border-b-2 border-white"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-r-2 border-b-2 border-white"></div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 bg-gray-900 border-t border-gray-800 flex justify-center">
            <button
                onClick={takePhoto}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-12 rounded-full shadow-lg hover:shadow-emerald-500/20 active:scale-95 transition-all flex items-center gap-2"
            >
              <div className="w-3 h-3 bg-white rounded-full"></div>
              Capture
            </button>
          </div>

        </div>
      </div>
  );
};

export default CameraView;