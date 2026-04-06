import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, BookOpen, Camera, CheckCircle } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
          <CheckCircle className="w-8 h-8" />
          <span>SmartAttend</span>
        </Link>

        <div className="flex items-center gap-6">
          {isAuthenticated ? (
            <>
              {user?.role === 'student' ? (
                <>
                  <Link to="/student/dashboard" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Dashboard</Link>
                  <Link to="/student/mark-attendance" className="flex items-center gap-1 text-slate-600 hover:text-indigo-600 font-medium transition-colors">
                    <Camera className="w-4 h-4" />
                    Attendance
                  </Link>
                </>
              ) : (
                <Link to="/lecturer/dashboard" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">Dashboard</Link>
              )}
              
              <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-semibold">{user?.name}</span>
                  <span className="text-xs text-slate-500 capitalize">{user?.role}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-slate-600 hover:text-indigo-600 font-medium">Login</Link>
              <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
