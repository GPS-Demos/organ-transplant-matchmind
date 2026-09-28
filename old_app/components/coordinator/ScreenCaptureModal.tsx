import React, { useState, useRef, useEffect, useCallback } from 'react';

interface ScreenCaptureModalProps {
  mode: 'photo' | 'video';
  onClose: () => void;
  onCapture: (blob: Blob, type: 'photo' | 'video') => void;
}

const ScreenCaptureModal: React.FC<ScreenCaptureModalProps> = ({ mode, onClose, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  
  const streamRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startScreenCapture = useCallback(async () => {
    setError(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setStream(null);

    try {
      const mediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: "always" } as MediaTrackConstraints,
        audio: false
      });
      
      mediaStream.getVideoTracks()[0].addEventListener('ended', () => {
        onClose();
      });

      streamRef.current = mediaStream;
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
        let message = "Could not start screen capture. Please grant permission and try again.";
        if (err.name === 'NotAllowedError') {
            message = "Permission to capture the screen was denied. Please grant permission in your browser and try again.";
        } else if (err.name === 'NotFoundError') {
            message = "No screen capture sources are available.";
        } else if (window.location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
            message = "Screen capture requires a secure connection (HTTPS).";
        }
        console.error("Error accessing screen capture:", err);
        setError(message);
    }
  }, [onClose]);

  useEffect(() => {
    startScreenCapture();

    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on mount

  const handleCaptureScreenshot = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      canvas.toBlob((blob) => {
        if (blob) {
          onCapture(blob, 'photo');
        }
      }, 'image/png');
      
      stream?.getTracks().forEach(track => track.stop());
    }
  };

  const handleStartRecording = () => {
    if (!stream) return;
    setIsRecording(true);
    recordedChunksRef.current = [];
    
    let options = { mimeType: 'video/webm' };
    try {
      mediaRecorderRef.current = new MediaRecorder(stream, options);
    } catch (e) {
      console.error('Exception while creating MediaRecorder:', e);
      setError('Video recording is not supported on your browser.');
      setIsRecording(false);
      return;
    }
    
    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = () => {
      const videoBlob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      onCapture(videoBlob, 'video');
    };

    mediaRecorderRef.current.start();
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75" aria-modal="true" role="dialog">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl mx-4 transform transition-all">
        <div className="p-6">
          <h3 className="text-xl font-semibold leading-6 text-slate-900 dark:text-slate-100">
            {mode === 'photo' ? 'Take Screenshot' : 'Record Screen'}
          </h3>
          {error && (
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-500/50 rounded-md text-center">
                <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}
          <div className="mt-4 bg-black rounded-md overflow-hidden relative border">
            <video ref={videoRef} autoPlay playsInline className="w-full h-auto" style={{ maxHeight: '60vh' }} />
            <canvas ref={canvasRef} className="hidden" />
            {isRecording && <div className="absolute top-4 right-4 h-4 w-4 bg-red-500 rounded-full animate-pulse"></div>}
            {!stream && !error && (
                <div className="absolute inset-0 flex items-center justify-center text-white">
                    <p>Waiting for screen selection...</p>
                </div>
            )}
          </div>
           <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center">
             {error ? 'Please resolve the issue and try again.' : 'Your selected screen or window is being previewed above. Use the buttons below to capture.'}
            </p>
        </div>
        <div className="bg-slate-50 dark:bg-gray-900/70 px-6 py-4 flex justify-between items-center">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-gray-700 border border-slate-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Cancel
          </button>
           
           {error ? (
                <button
                    type="button"
                    onClick={startScreenCapture}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Try Again
                </button>
           ) : (
                mode === 'photo' ? (
                <button
                    type="button"
                    onClick={handleCaptureScreenshot}
                    disabled={!stream || !!error}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    Take Screenshot
                </button>
                ) : (
                isRecording ? (
                    <button
                        type="button"
                        onClick={handleStopRecording}
                        className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" /></svg>
                        Stop Recording
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleStartRecording}
                        disabled={!stream || !!error}
                        className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" /></svg>
                        Start Recording
                    </button>
                )
                )
           )}
        </div>
      </div>
    </div>
  );
};

export default ScreenCaptureModal;
