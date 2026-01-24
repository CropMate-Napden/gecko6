import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    let isMounted = true;
    let currentStream: MediaStream | null = null; // Local variable to ensure cleanup works

    async function startCamera() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            // lowering ideal resolution slightly can help startup speed on some mobile devices
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          },
          audio: false
        });

        if (isMounted) {
          currentStream = s; // Capture for cleanup
          setStream(s);
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            // We removed the explicit .play() here; we let onLoadedMetadata handle it below
          }
        } else {
          // If component unmounted while we were waiting for camera, stop it immediately
          s.getTracks().forEach(track => track.stop());
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        alert("Could not access camera. Please ensure you have given permission.");
        onCancel();
      }
    }

    startCamera();

    return () => {
      isMounted = false;
      // Fix: Stop the local 'currentStream', not the state 'stream' (which is null in this closure)
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []); // Empty dependency array is fine now that we use currentStream

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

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
        <div className="absolute inset-0">
          <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              // Fix: Ensure play() is called only when data is ready
              onLoadedMetadata={() => {
                videoRef.current?.play().catch(e => console.error("Play error:", e));
              }}
              className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="absolute inset-0 flex flex-col justify-between">
          <div className="flex justify-between items-center p-4 text-white bg-black/40 backdrop-blur-sm">
            <button onClick={onCancel} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <span className="font-medium text-lg">Analyze Crop</span>
            <div className="w-10"></div>
          </div>

          <div className="flex-1 flex flex-col justify-end items-center">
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