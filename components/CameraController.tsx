import React, { useRef, useEffect, useCallback } from 'react';
import { recognizeGesture } from '../services/gestureRecognizer';

interface CameraControllerProps {
  isDetecting: boolean;
  onGestureRecognized: (gesture: string) => void;
}

const CameraController: React.FC<CameraControllerProps> = ({ isDetecting, onGestureRecognized }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handsRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const animationFrameId = useRef<number>();

  const onResults = useCallback((results: any) => {
    if (!canvasRef.current || !videoRef.current) return;

    const canvasCtx = canvasRef.current.getContext('2d');
    if (!canvasCtx) return;

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    
    // Flip the canvas horizontally for a selfie view
    canvasCtx.translate(canvasRef.current.width, 0);
    canvasCtx.scale(-1, 1);
    
    canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      for (const landmarks of results.multiHandLandmarks) {
        // These are functions from the MediaPipe CDN scripts
        // FIX: Cast window to any to access MediaPipe properties not known to TypeScript.
        (window as any).drawConnectors(canvasCtx, landmarks, (window as any).HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 5 });
        // FIX: Cast window to any to access MediaPipe properties not known to TypeScript.
        (window as any).drawLandmarks(canvasCtx, landmarks, { color: '#FF0000', lineWidth: 2 });
      }
      
      const gesture = recognizeGesture(results.multiHandLandmarks[0]);
      if (gesture) {
        onGestureRecognized(gesture);
        // Display detected gesture on canvas
        canvasCtx.scale(-1, 1); // Flip back to draw text correctly
        canvasCtx.translate(-canvasRef.current.width, 0);
        
        canvasCtx.fillStyle = 'yellow';
        canvasCtx.font = 'bold 30px Arial';
        canvasCtx.fillText(gesture, 20, 50);
      }
    }
    canvasCtx.restore();
  }, [onGestureRecognized]);


  const startDetection = useCallback(() => {
    if (handsRef.current && videoRef.current) {
      // FIX: Cast window to any to access MediaPipe properties not known to TypeScript.
      cameraRef.current = new (window as any).Camera(videoRef.current, {
        onFrame: async () => {
          if (videoRef.current) {
            await handsRef.current.send({ image: videoRef.current });
          }
        },
        width: 640,
        height: 480,
      });
      cameraRef.current.start();
    }
  }, []);

  const stopDetection = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
    if (canvasRef.current) {
      const canvasCtx = canvasRef.current.getContext('2d');
      canvasCtx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, []);

  useEffect(() => {
    // FIX: Cast window to any to access MediaPipe properties not known to TypeScript.
    handsRef.current = new (window as any).Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    handsRef.current.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    handsRef.current.onResults(onResults);

    return () => {
      stopDetection();
    };
  }, [onResults, stopDetection]);

  useEffect(() => {
    if (isDetecting) {
      startDetection();
    } else {
      stopDetection();
    }
  }, [isDetecting, startDetection, stopDetection]);

  return (
    <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-2xl bg-gray-800 border-2 border-gray-700">
      <video ref={videoRef} className="hidden" />
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" width="640" height="480" />
      {!isDetecting && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60">
          <p className="text-xl font-semibold">Camera is off. Press "Start Detection".</p>
        </div>
      )}
    </div>
  );
};

export default CameraController;