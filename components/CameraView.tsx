import React, { useRef, useEffect, useState } from 'react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let stream: MediaStream | null = null;

    async function startCamera() {
      try {
        // Request camera with NO constraints to ensure maximum compatibility
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Force play
          await videoRef.current.play();
        }
      } catch (err: any) {
        setError(err.message);
      }
    }

    startCamera();

    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  const takePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const data = canvas.toDataURL('image/jpeg');
        onCapture(data.split(',')[1]);
      }
    }
  };

  return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'red', // If you see RED, the video is missing
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>

        {/* ERROR MESSAGE */}
        {error && <div style={{background: 'white', padding: 20, color: 'red'}}>Error: {error}</div>}

        {/* RAW VIDEO ELEMENT - No CSS Classes */}
        <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: '80%',
              maxWidth: '600px',
              border: '5px solid yellow', // Visual check for element bounds
              background: 'black'
            }}
        />

        {/* Controls */}
        <div style={{marginTop: 20, display: 'flex', gap: 20}}>
          <button
              onClick={onCancel}
              style={{padding: '20px', fontSize: '20px', background: 'white', border: 'none', borderRadius: 10}}
          >
            Close
          </button>
          <button
              onClick={takePhoto}
              style={{padding: '20px', fontSize: '20px', background: 'lime', border: 'none', borderRadius: 10}}
          >
            Capture Photo
          </button>
        </div>
      </div>
  );
};

export default CameraView;