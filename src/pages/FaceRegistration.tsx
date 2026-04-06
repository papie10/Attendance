import { useState, useEffect } from 'react';
import { useWebcam } from '../hooks/useWebcam';
import api from '../lib/api';
import { motion } from 'motion/react';
import { Camera, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function FaceRegistration() {
  const { videoRef, startWebcam, stopWebcam, captureImage } = useWebcam();
  const { user } = useAuth();
  const [capturing, setCapturing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'capturing' | 'success' | 'error'>('idle');

  useEffect(() => {
    startWebcam();
    return () => stopWebcam();
  }, [startWebcam, stopWebcam]);

  const handleRegister = async () => {
    setCapturing(true);
    setStatus('capturing');
    setProgress(0);

    // Simulate capturing multiple frames for training
    for (let i = 1; i <= 10; i++) {
      await new Promise(r => setTimeout(r, 300));
      setProgress(i * 10);
    }

    const image = captureImage();
    if (!image) {
      setStatus('error');
      setCapturing(false);
      return;
    }

    try {
      // Convert dataURL to blob
      const res = await fetch(image);
      const blob = await res.blob();
      const formData = new FormData();
      formData.append('face_image', blob, 'face.jpg');
      formData.append('student_id', user?.id.toString() || '');

      await api.post('/face/register', formData);
      setStatus('success');
    } catch (err) {
      setStatus('error');
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-900">Face Registration</h2>
          <p className="text-slate-500 mt-2">Register your facial biometric data for attendance verification</p>
        </div>

        <div className="relative aspect-video bg-slate-900 rounded-2xl overflow-hidden mb-8 border-4 border-slate-100 shadow-inner">
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className="w-full h-full object-cover"
          />
          
          {status === 'capturing' && (
            <div className="absolute inset-0 bg-indigo-600/20 backdrop-blur-[2px] flex flex-col items-center justify-center">
              <div className="w-64 h-2 bg-white/30 rounded-full overflow-hidden mb-4">
                <motion.div 
                  className="h-full bg-white"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-white font-bold">Capturing Facial Features... {progress}%</p>
            </div>
          )}

          {status === 'success' && (
            <div className="absolute inset-0 bg-green-600/90 flex flex-col items-center justify-center text-white">
              <CheckCircle className="w-20 h-20 mb-4" />
              <p className="text-2xl font-bold">Registration Successful!</p>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-4">
          {status === 'idle' && (
            <button 
              onClick={handleRegister}
              className="bg-indigo-600 text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all flex items-center gap-3 shadow-lg shadow-indigo-100"
            >
              <Camera className="w-6 h-6" />
              Start Registration
            </button>
          )}

          {status === 'error' && (
            <div className="text-center">
              <div className="flex items-center gap-2 text-red-600 font-bold mb-4">
                <AlertCircle className="w-6 h-6" />
                <span>Failed to capture facial data. Please try again.</span>
              </div>
              <button 
                onClick={() => setStatus('idle')}
                className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center gap-2 mx-auto"
              >
                <RefreshCw className="w-5 h-5" />
                Retry
              </button>
            </div>
          )}

          {status === 'success' && (
            <button 
              onClick={() => window.history.back()}
              className="bg-slate-900 text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-slate-800 transition-all"
            >
              Back to Dashboard
            </button>
          )}
        </div>

        <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-100">
          <h4 className="text-amber-800 font-bold mb-1 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Important Instructions
          </h4>
          <ul className="text-sm text-amber-700 list-disc list-inside space-y-1">
            <li>Ensure you are in a well-lit environment.</li>
            <li>Keep your face centered in the camera frame.</li>
            <li>Remove glasses or hats for better accuracy.</li>
            <li>Look directly at the camera during capture.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
