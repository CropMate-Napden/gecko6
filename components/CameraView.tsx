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
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }, // Try rear camera
          audio: false
        });
      } catch (err) {
        // Fallback for laptops/desktops
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
        } catch (e) {
          setError("Camera access denied.");
          return;
        }
      }

      if (videoRef.current && stream) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    };

    startCamera();

    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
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
      // CHANGE 1: z-[99999] ensures it is on top of EVERYTHING (including your sticky footers)
      // CHANGE 2: bg-black (Solid) instead of transparent, so the background app is completely hidden
      <div className="fixed inset-0 z-[99999] bg-black flex items-center justify-center p-4">

        {/* Container */}
        <div className="relative w-full max-w-lg bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">

          {/* Header */}
          <div className="p-4 bg-gray-900 flex justify-between items-center z-10">
            <span className="text-white font-medium pl-2">New Scan</span>
            <button
                onClick={onCancel}
                className="p-2 rounded-full bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Camera Feed */}
          <div className="relative w-full aspect-[3/4] sm:aspect-[4/3] bg-black overflow-hidden">
            {error ? (
                <div className="absolute inset-0 flex items-center justify-center text-red-400">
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

            {/* Guide Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-64 h-64 border border-white/30 rounded-lg relative shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
                <div className="absolute top-0 left-0 w-6 h-6 border-l-2 border-t-2 border-emerald-500 -ml-[1px] -mt-[1px]"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-r-2 border-t-2 border-emerald-500 -mr-[1px] -mt-[1px]"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-l-2 border-b-2 border-emerald-500 -ml-[1px] -mb-[1px]"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-r-2 border-b-2 border-emerald-500 -mr-[1px] -mb-[1px]"></div>
              </div>
            </div>
          </div>

          {/* Footer with Capture Button */}
          <div className="p-6 bg-gray-900 flex justify-center border-t border-gray-800">
            <button
                onClick={takePhoto}
                className="group relative flex items-center justify-center"
            >
              <div className="w-16 h-16 rounded-full border-4 border-emerald-500 transition-all group-active:scale-95"></div>
              <div className="absolute w-12 h-12 bg-white rounded-full transition-all group-hover:scale-90"></div>
            </button>
          </div>

        </div>
      </div>
  );
};

export default CameraView;