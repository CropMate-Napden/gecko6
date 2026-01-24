import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [debugLog, setDebugLog] = useState<string[]>([]);

  // Helper to add logs to the screen
  const log = (msg: string) => {
    console.log(`[Camera] ${msg}`);
    setDebugLog(prev => [...prev.slice(-4), msg]); // Keep last 5 logs
  };

  useEffect(() => {
    let stream: MediaStream | null = null;
    let isMounted = true;

    async function startCamera() {
      try {
        log("Requesting camera access...");

        // 1. SIMPLEST POSSIBLE REQUEST (No facingMode, no resolution constraints)
        // This ensures it works on laptops, desktops, and mobiles indiscriminately.
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });

        if (!isMounted) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        log("Stream obtained. Tracks: " + stream.getVideoTracks().length);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          log("Attached stream to video element.");

          // Explicitly attempt play
          try {
            await videoRef.current.play();
            log("Play() command successful.");
          } catch (playErr: any) {
            log("Play() failed: " + playErr.message);
          }
        }
      } catch (err: any) {
        log("FATAL ERROR: " + err.message);
        alert("Camera Error: " + err.message);
      }
    }

    startCamera();

    return () => {
      isMounted = false;
      log("Cleaning up stream...");
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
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
        {/* --- DEBUG OVERLAY (Remove this after it works) --- */}
        <div className="absolute top-20 left-4 z-[100] bg-black/80 text-red-400 p-2 text-xs font-mono rounded max-w-[300px] pointer-events-none">
          <p className="font-bold border-b border-red-500 mb-1">DEBUG LOG:</p>
          {debugLog.map((l, i) => <div key={i}>{l}</div>)}
        </div>
        {/* ------------------------------------------------ */}

        <div className="absolute inset-0 bg-black flex items-center justify-center">
          <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onLoadedData={() => log("Event: LoadedData (Video has frames)")}
              onWaiting={() => log("Event: Waiting (Buffering)")}
              onPlaying={() => log("Event: Playing (Active)")}
              className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="absolute inset-0 flex flex-col justify-between z-10 pointer-events-none">
          <div className="flex justify-between items-center p-4 bg-gradient-to-b from-black/60 to-transparent pointer-events-auto">
            <button onClick={onCancel} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <span className="text-white font-medium drop-shadow-md">CropMate AI</span>
            <div className="w-10"></div>
          </div>

          <div className="p-8 flex justify-center items-center bg-gradient-to-t from-black/60 to-transparent pointer-events-auto">
            <button onClick={takePhoto} className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
              <div className="w-16 h-16 rounded-full border-2 border-black/10"></div>
            </button>
          </div>
        </div>

        {/* Scan Square */}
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