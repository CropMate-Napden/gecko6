import React, { useState, useCallback, useEffect, useRef } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  // We use a "Callback Ref" to handle the video element.
  // This guarantees we only try to play video when the DOM is 100% ready.
  const videoRef = useCallback((node: HTMLVideoElement | null) => {
    if (node && stream) {
      node.srcObject = stream;
      node.onloadedmetadata = () => {
        node.play().catch((e) => console.error("Play Error:", e));
      };
    }
  }, [stream]);

  // Use a standard ref for the canvas since we only need it on button click
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize Camera Stream
  useEffect(() => {
    let currentStream: MediaStream | null = null;
    let isMounted = true;

    async function initCamera() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }, // Default to environment
          audio: false,
        });

        if (isMounted) {
          setStream(s);
          currentStream = s;
        } else {
          s.getTracks().forEach(t => t.stop());
        }
      } catch (err: any) {
        // Fallback: If 'environment' fails, try ANY camera (common on laptops)
        try {
          const sFallback = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          if (isMounted) {
            setStream(sFallback);
            currentStream = sFallback;
          }
        } catch (fallbackErr) {
          setError("Camera access denied or unavailable.");
        }
      }
    }

    initCamera();

    return () => {
      isMounted = false;
      if (currentStream) {
        currentStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    // We have to find the video element manually since we are using a callback ref
    const video = document.querySelector('video');

    if (video && canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        onCapture(dataUrl.split(',')[1]);
      }
    }
  };

  return (
      <div className="fixed inset-0 z-[60] bg-black">
        {error && (
            <div className="absolute top-10 left-0 right-0 z-50 flex justify-center">
              <div className="bg-red-600 text-white px-4 py-2 rounded shadow-lg">{error}</div>
            </div>
        )}

        {/* Video Layer */}
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          {stream && (
              <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover" // Try removing 'object-cover' if it still looks weird
              />
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* UI Overlay Layer */}
        <div className="absolute inset-0 flex flex-col justify-between z-10 pointer-events-none">
          {/* Header */}
          <div className="flex justify-between items-center p-4 bg-gradient-to-b from-black/60 to-transparent pointer-events-auto">
            <button onClick={onCancel} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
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

        {/* Viewfinder Square (Visual only) */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-64 h-64 border-2 border-white/30 rounded-lg relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 -mt-[2px] -ml-[2px]"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 -mt-[2px] -mr-[2px]"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 -mb-[2px] -ml-[2px]"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 -mb-[2px] -mr-[2px]"></div>
          </div>
        </div>
      </div>
  );
};

export default CameraView;