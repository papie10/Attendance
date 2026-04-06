import { useState, useEffect } from 'react';
import { useWebcam } from '../hooks/useWebcam';
import api from '../lib/api';
import { motion } from 'motion/react';
import { Camera, CheckCircle, AlertCircle, Lock, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AttendanceMarking() {
  const { videoRef, startWebcam, stopWebcam, captureImage } = useWebcam();
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    startWebcam();
    return () => stopWebcam();
  }, [startWebcam, stopWebcam]);

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('verifying');
    setError('');

    const image = captureImage();
    if (!image) {
      setStatus('error');
      setError('Could not capture image from webcam.');
      return;
    }

    try {
      const res = await fetch(image);
      const blob = await res.blob();
      const formData = new FormData();
      formData.append('face_image', blob, 'face.jpg');
      formData.append('session_password', password);
      formData.append('session_id', sessionId);

      const response = await api.post('/face/recognize', formData);
      if (response.data.success) {
        setStatus('success');
      }
    } catch (err: any) {
      setStatus('error');
      setError(err.response?.data?.message || 'Verification failed. Please check the session details.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
      <div className="space-y-6">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Mark Attendance</h2>
          
          <form onSubmit={handleMarkAttendance} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Session ID</label>
              <input 
                required
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Enter Session ID"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Session Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-mono tracking-widest"
                  placeholder="e.g. ATT2024"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={status === 'verifying'}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-lg shadow-lg shadow-indigo-100"
            >
              {status === 'verifying' ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Verifying Identity...
                </>
              ) : (
                <>
                  <Camera className="w-6 h-6" />
                  Verify & Mark
                </>
              )}
            </button>
          </form>

          {status === 'error' && (
            <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {status === 'success' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 p-6 bg-green-50 text-green-700 rounded-xl border border-green-100 text-center"
            >
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
              <h3 className="text-xl font-bold mb-1">Attendance Marked!</h3>
              <p className="text-sm">Your identity has been verified and attendance logged.</p>
            </motion.div>
          )}
        </div>
      </div>

      <div className="relative aspect-square md:aspect-auto bg-slate-900 rounded-2xl overflow-hidden border-4 border-white shadow-2xl">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 border-[40px] border-black/20 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-indigo-400/50 rounded-full pointer-events-none"></div>
        
        <div className="absolute bottom-6 left-6 right-6 bg-black/40 backdrop-blur-md p-4 rounded-xl text-white text-center">
          <p className="text-sm font-medium">Position your face within the circle for verification</p>
        </div>
      </div>
    </div>
  );
}
