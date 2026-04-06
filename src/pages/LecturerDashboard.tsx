import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { motion } from 'motion/react';
import { Plus, BookOpen, Users, Play, StopCircle, Download, Trash2, AlertCircle } from 'lucide-react';

export default function LecturerDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: '', code: '' });
  const [activeSession, setActiveSession] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get(`/courses/lecturer/${user?.id}`);
      setCourses(res.data.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/courses/create', { course_name: newCourse.name, course_code: newCourse.code });
      setNewCourse({ name: '', code: '' });
      setShowNewCourse(false);
      fetchData();
    } catch (err) {
      alert('Failed to create course');
    }
  };

  const startSession = async (courseId: number) => {
    const password = Math.random().toString(36).substring(2, 8).toUpperCase();
    try {
      const res = await api.post('/attendance/session/create', { course_id: courseId, session_password: password });
      setActiveSession(res.data.data);
    } catch (err) {
      alert('Failed to start session');
    }
  };

  const endSession = async () => {
    if (!activeSession) return;
    try {
      await api.post('/attendance/session/end', { session_id: activeSession.session_id });
      setActiveSession(null);
    } catch (err) {
      alert('Failed to end session');
    }
  };

  const exportReport = async (courseId: number) => {
    try {
      const res = await api.get(`/reports/course/${courseId}/export`);
      const data = res.data.data;
      const csv = [
        ['Name', 'Matric Number', 'Course', 'Date', 'Confidence'],
        ...data.map((r: any) => [r.name, r.matric_number, r.course_name, r.marked_at, r.confidence_score])
      ].map(e => e.join(",")).join("\n");
      
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('hidden', '');
      a.setAttribute('href', url);
      a.setAttribute('download', 'attendance_report.csv');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      alert('Failed to export report');
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Lecturer Dashboard</h1>
          <p className="text-slate-500">{user?.name} | {user?.department}</p>
        </div>
        <button 
          onClick={() => setShowNewCourse(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
        >
          <Plus className="w-5 h-5" />
          New Course
        </button>
      </header>

      {activeSession && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-indigo-600 text-white p-8 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div>
            <h2 className="text-2xl font-bold mb-1">Active Attendance Session</h2>
            <p className="text-indigo-100 opacity-80">Students can now mark their attendance using the password below.</p>
          </div>
          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-1">Session Password</p>
              <p className="text-4xl font-black tracking-tighter">{activeSession.session_password}</p>
            </div>
            <button 
              onClick={endSession}
              className="bg-white text-red-600 px-6 py-3 rounded-xl font-bold hover:bg-red-50 transition-colors flex items-center gap-2"
            >
              <StopCircle className="w-5 h-5" />
              End Session
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course: any) => (
          <div key={course.course_id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-indigo-600" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{course.course_code}</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-6">{course.course_name}</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => startSession(course.course_id)}
                disabled={!!activeSession}
                className="flex items-center justify-center gap-2 bg-slate-900 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-800 disabled:opacity-50 transition-all"
              >
                <Play className="w-4 h-4" />
                Start
              </button>
              <button 
                onClick={() => exportReport(course.course_id)}
                className="flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 py-2 rounded-lg text-sm font-bold hover:bg-slate-50 transition-all"
              >
                <Download className="w-4 h-4" />
                Report
              </button>
            </div>
          </div>
        ))}

        {courses.length === 0 && !loading && (
          <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-slate-200">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-medium">No courses found. Create your first course to get started.</p>
          </div>
        )}
      </div>

      {showNewCourse && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md p-8 rounded-2xl shadow-2xl"
          >
            <h2 className="text-2xl font-bold mb-6">Create New Course</h2>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Course Name</label>
                <input 
                  required
                  value={newCourse.name}
                  onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Data Structures"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Course Code</label>
                <input 
                  required
                  value={newCourse.code}
                  onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. CSC301"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowNewCourse(false)}
                  className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white px-4 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
