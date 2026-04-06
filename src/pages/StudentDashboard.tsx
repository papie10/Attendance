import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { motion } from 'motion/react';
import { BookOpen, Calendar, Clock, CheckCircle, AlertCircle, Camera } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, present: 0 });
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch stats and recent attendance
    // For now, using mock data for the UI
    setLoading(false);
  }, []);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-slate-500">Matric: {user?.matric_number} | {user?.department}</p>
        </div>
        <div className="flex gap-3">
          <Link to="/student/face-registration" className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition-colors">
            <Camera className="w-4 h-4" />
            Update Face Data
          </Link>
          <Link to="/student/mark-attendance" className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100">
            <CheckCircle className="w-4 h-4" />
            Mark Attendance
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<BookOpen className="w-6 h-6 text-indigo-600" />}
          label="Total Courses"
          value="5"
        />
        <StatCard 
          icon={<Calendar className="w-6 h-6 text-green-600" />}
          label="Attendance Rate"
          value="85%"
        />
        <StatCard 
          icon={<Clock className="w-6 h-6 text-amber-600" />}
          label="Last Session"
          value="2 days ago"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold">Recent Attendance</h2>
          <button className="text-indigo-600 text-sm font-bold hover:underline">View All</button>
        </div>
        <div className="divide-y divide-slate-50">
          {recentAttendance.length > 0 ? (
            recentAttendance.map((record: any, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{record.course_name}</p>
                  <p className="text-sm text-slate-500">{record.date}</p>
                </div>
                <span className="px-3 py-1 bg-green-50 text-green-600 text-xs font-bold rounded-full">Present</span>
              </div>
            ))
          ) : (
            <div className="px-6 py-12 text-center text-slate-500">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No recent attendance records found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}
