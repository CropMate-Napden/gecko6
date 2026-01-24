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
        // 1. Simple Request (Same as the working "Red Screen" test)
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });

        // 2. Attach Stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch (err: any) {
        console.error("Camera Error:", err);
        setError("Camera access denied or unavailable.");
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
      // 1. Dark Overlay (z-index high to cover dashboard)
      <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">

        {/* 2. The "Card" Container */}
        <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden w-full max-w-lg shadow-2xl flex flex-col">

          {/* Header */}
          <div className="p-4 border-b border-gray-800 flex justify-between items-center">
            <span className="text-white font-medium">Scan Crop</span>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 3. The Camera Feed Area */}
          <div className="relative aspect-[3/4] sm:aspect-square bg-black">
            {error ? (
                <div className="absolute inset-0 flex items-center justify-center text-red-500 p-4 text-center">
                  {error}
                </div>
            ) : (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                />
            )}

            {/* Simple Overlay Guide (Optional) */}
            <div className="absolute inset-0 pointer-events-none border-[20px] border-black/30">
              <div className="w-full h-full border-2 border-white/50 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/50 text-xs bg-black/50 px-2 py-1 rounded">
                  Center Plant
                </div>
              </div>
            </div>
          </div>

          {/* Footer / Controls */}
          <div className="p-6 bg-gray-900 flex justify-center border-t border-gray-800">
            <button
                onClick={takePhoto}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transform active:scale-95 transition-all flex items-center gap-2"
            >
              <div className="w-4 h-4 bg-white rounded-full animate-pulse"></div>
              Capture Photo
            </button>
          </div>

        </div>
      </div>
  );
};

export default CameraView;