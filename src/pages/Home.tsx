import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldCheck, Users, BarChart3, Camera } from 'lucide-react';

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto">
      <section className="text-center py-16">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-extrabold tracking-tight text-slate-900 mb-6"
        >
          Automated Attendance with <span className="text-indigo-600">Facial Recognition</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto"
        >
          A secure, efficient, and smart way to manage attendance in educational institutions. 
          Eliminate manual logs and ensure accuracy with biometric verification.
        </motion.p>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center gap-4"
        >
          <Link to="/register" className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all">
            Get Started
          </Link>
          <Link to="/login" className="bg-white text-slate-900 border border-slate-200 px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all">
            Login
          </Link>
        </motion.div>
      </section>

      <section className="grid md:grid-cols-3 gap-8 py-16">
        <FeatureCard 
          icon={<ShieldCheck className="w-8 h-8 text-indigo-600" />}
          title="Secure Verification"
          description="Advanced facial recognition ensures that only the right students mark their attendance."
        />
        <FeatureCard 
          icon={<Users className="w-8 h-8 text-indigo-600" />}
          title="Role-Based Access"
          description="Dedicated portals for students to mark attendance and lecturers to manage sessions."
        />
        <FeatureCard 
          icon={<BarChart3 className="w-8 h-8 text-indigo-600" />}
          title="Real-time Reports"
          description="Generate and export attendance logs in CSV or Excel format instantly."
        />
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-4 bg-indigo-50 w-16 h-16 rounded-xl flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{description}</p>
    </div>
  );
}
