import { useEffect, useRef, useState } from 'react';
import './CameraFeed.css';

export default function CameraFeed() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let stream: MediaStream | null = null;
    
    async function setupCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError('Camera access denied. Please allow camera permissions to continue the simulation.');
      }
    }

    setupCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="camera-container glass-panel">
      <div className="camera-header">
        <div className="recording-indicator">
          <span className="red-dot animate-pulse"></span>
          <span>LIVE</span>
        </div>
        <div className="ai-status">Apex AI Analyzing...</div>
      </div>
      
      <div className="video-wrapper">
        {!hasPermission && !error && (
          <div className="camera-placeholder animate-pulse">Requesting Camera Access...</div>
        )}
        {error && <div className="camera-error">{error}</div>}
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className={`video-element ${!hasPermission ? 'hidden' : ''}`}
        />
        
        {/* Animated facial tracking box overlay */}
        {hasPermission && (
          <div className="tracking-overlay">
            <div className="tracking-corner top-left"></div>
            <div className="tracking-corner top-right"></div>
            <div className="tracking-corner bottom-left"></div>
            <div className="tracking-corner bottom-right"></div>
          </div>
        )}
      </div>
    </div>
  );
}
