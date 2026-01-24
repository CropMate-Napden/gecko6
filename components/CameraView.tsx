import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [debugLog, setDebugLog] = useState<string[]>([]);
  const [activeLabel, setActiveLabel] = useState<string>("Unknown Camera");

  const log = (msg: string) => {
    // console.log(`[Camera] ${msg}`); // Uncomment for console logs
    setDebugLog(prev => [...prev.slice(-4), msg]);
  };

  useEffect(() => {
    let stream: MediaStream | null = null;
    let animationFrameId: number;
    let isMounted = true;

    async function startCamera() {
      try {
        log("Init...");

        // 1. Get Stream
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }, // Try rear camera first
          audio: false
        });

        if (!isMounted) return;

        // 2. Log Camera Name (To check if it's a virtual camera)
        const track = stream.getVideoTracks()[0];
        if (track) {
          setActiveLabel(track.label);
          log(`Cam: ${track.label.substring(0, 20)}...`);
        }

        // 3. Attach to hidden video element
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Wait for metadata to load before playing
          videoRef.current.onloadedmetadata = () => {
            if(videoRef.current) videoRef.current.play().catch(e => log("Play err: " + e.message));
          };
        }

      } catch (err: any) {
        // Fallback to any camera if environment fails
        try {
          log("Env cam failed, trying default...");
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current && isMounted) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        } catch (e: any) {
          log("FATAL: " + e.message);
        }
      }
    }

    // 4. THE RENDER LOOP: Draw video to canvas 30fps
    const renderLoop = () => {
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Only draw if video has data
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          // Set canvas size to match video (once)
          if (canvas.width !== video.videoWidth) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            log(`Res: ${video.videoWidth}x${video.videoHeight}`);
          }

          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Mirror effect if using front camera (optional, good for UX)
            // ctx.translate(canvas.width, 0);
            // ctx.scale(-1, 1);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          }
        }
      }
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    startCamera();
    renderLoop();

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationFrameId);
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  const takePhoto = () => {
    if (canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.85);
      onCapture(dataUrl.split(',')[1]);
    }
  };

  return (
      <div className="fixed inset-0 z-[60] bg-black">
        {/* Debug Info */}
        <div className="absolute top-20 left-4 z-[100] bg-black/60 text-green-400 p-2 text-[10px] font-mono rounded pointer-events-none">
          <p className="font-bold text-white">ACTIVE SOURCE:</p>
          <p>{activeLabel}</p>
          <div className="h-2"></div>
          <p className="font-bold text-white">LOGS:</p>
          {debugLog.map((l, i) => <div key={i}>{l}</div>)}
        </div>

        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
          {/* HIDDEN VIDEO ELEMENT (Source) */}
          <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="absolute opacity-0 pointer-events-none w-1 h-1"
          />

          {/* VISIBLE CANVAS ELEMENT (Display) */}
          <canvas
              ref={canvasRef}
              className="w-full h-full object-cover"
          />
        </div>

        {/* UI Overlay */}
        <div className="absolute inset-0 flex flex-col justify-between z-10 pointer-events-none">
          <div className="flex justify-between items-center p-4 bg-gradient-to-b from-black/60 to-transparent pointer-events-auto">
            <button onClick={onCancel} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="p-8 flex justify-center items-center bg-gradient-to-t from-black/60 to-transparent pointer-events-auto">
            <button onClick={takePhoto} className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
              <div className="w-16 h-16 rounded-full border-2 border-black/10"></div>
            </button>
          </div>
        </div>

        {/* Scan Square */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-64 h-64 border-2 border-white/30 rounded-lg relative shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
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