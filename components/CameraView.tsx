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
    async function startCamera() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false
        });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play(); // Explicitly play the video
          console.log("Camera stream successfully set to video element and play() called.");
        } else {
          console.log("Video ref not available when setting stream.");
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        alert("Could not access camera. Please check permissions.");
        onCancel();
      }
    }
    startCamera();

    return () => {
      if (stream) {
        console.log("Stopping camera stream.");
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col">
      {/* Header Controls */}
      <div className="flex justify-between items-center p-4 text-white bg-black/50 backdrop-blur-sm z-20">
        <button onClick={onCancel} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <span className="font-medium text-lg">Analyze Crop</span>
        <div className="w-10"></div>
      </div>

      {/* Camera Preview Layer */}
      <div className="flex-1 relative overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted // Added muted attribute
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Viewfinder Overlay */}
        <div className="absolute inset-0 border-[30px] sm:border-[50px] border-black/40 pointer-events-none z-10">
          <div className="w-full h-full border-2 border-white/50 rounded-lg relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 -mt-1 -ml-1"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 -mt-1 -mr-1"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 -mb-1 -ml-1"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 -mb-1 -mr-1"></div>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="p-6 sm:p-8 flex justify-center items-center bg-black/80 backdrop-blur-sm pb-10 sm:pb-8 z-20">
        <button 
          onClick={takePhoto}
          className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-full p-1 border-4 border-gray-400 hover:scale-105 active:scale-95 transition-transform shadow-lg shadow-white/20"
        >
          <div className="w-full h-full bg-white rounded-full border-2 border-black/20"></div>
        </button>
      </div>
    </div>
  );
};

export default CameraView;
