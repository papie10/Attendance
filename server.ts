import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import db from './src/lib/db.ts';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-prod';
const upload = multer({ storage: multer.memoryStorage() });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));

  // --- Auth Middleware ---
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // --- Auth Endpoints ---
  app.post('/api/auth/student/register', async (req, res) => {
    const { name, matric_number, email, password, gender, department, level } = req.body;
    try {
      const password_hash = await bcrypt.hash(password, 10);
      const stmt = db.prepare(`
        INSERT INTO students (name, matric_number, email, password_hash, gender, department, level)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const info = stmt.run(name, matric_number, email, password_hash, gender, department, level);
      res.status(201).json({ success: true, message: 'Student registered successfully', data: { student_id: info.lastInsertRowid } });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  });

  app.post('/api/auth/student/login', async (req, res) => {
    const { email, password } = req.body;
    const student: any = db.prepare('SELECT * FROM students WHERE email = ?').get(email);
    if (!student || !(await bcrypt.compare(password, student.password_hash))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: student.student_id, role: 'student', email: student.email }, JWT_SECRET);
    res.json({ success: true, data: { access_token: token, user: { ...student, password_hash: undefined } } });
  });

  app.post('/api/auth/lecturer/register', async (req, res) => {
    const { name, staff_id, email, password, department } = req.body;
    try {
      const password_hash = await bcrypt.hash(password, 10);
      const stmt = db.prepare(`
        INSERT INTO lecturers (name, staff_id, email, password_hash, department)
        VALUES (?, ?, ?, ?, ?)
      `);
      const info = stmt.run(name, staff_id, email, password_hash, department);
      res.status(201).json({ success: true, message: 'Lecturer registered successfully', data: { lecturer_id: info.lastInsertRowid } });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  });

  app.post('/api/auth/lecturer/login', async (req, res) => {
    const { email, password } = req.body;
    const lecturer: any = db.prepare('SELECT * FROM lecturers WHERE email = ?').get(email);
    if (!lecturer || !(await bcrypt.compare(password, lecturer.password_hash))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: lecturer.lecturer_id, role: 'lecturer', email: lecturer.email }, JWT_SECRET);
    res.json({ success: true, data: { access_token: token, user: { ...lecturer, password_hash: undefined } } });
  });

  // --- Course Endpoints ---
  app.post('/api/courses/create', authenticateToken, (req: any, res) => {
    if (req.user.role !== 'lecturer') return res.sendStatus(403);
    const { course_name, course_code } = req.body;
    try {
      const stmt = db.prepare('INSERT INTO courses (course_name, course_code, lecturer_id) VALUES (?, ?, ?)');
      const info = stmt.run(course_name, course_code, req.user.id);
      res.status(201).json({ success: true, data: { course_id: info.lastInsertRowid, course_name, course_code } });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  });

  app.get('/api/courses/lecturer/:id', authenticateToken, (req: any, res) => {
    const courses = db.prepare('SELECT * FROM courses WHERE lecturer_id = ?').all(req.params.id);
    res.json({ success: true, data: courses });
  });

  // --- Attendance Session Endpoints ---
  app.post('/api/attendance/session/create', authenticateToken, (req: any, res) => {
    if (req.user.role !== 'lecturer') return res.sendStatus(403);
    const { course_id, session_password } = req.body;
    try {
      const stmt = db.prepare('INSERT INTO attendance_sessions (course_id, session_password) VALUES (?, ?)');
      const info = stmt.run(course_id, session_password);
      res.status(201).json({ success: true, data: { session_id: info.lastInsertRowid, course_id, session_password, is_active: 1 } });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  });

  app.post('/api/attendance/session/end', authenticateToken, (req: any, res) => {
    const { session_id } = req.body;
    db.prepare('UPDATE attendance_sessions SET is_active = 0, ended_at = CURRENT_TIMESTAMP WHERE session_id = ?').run(session_id);
    res.json({ success: true, message: 'Session ended' });
  });

  app.get('/api/attendance/session/:id/records', authenticateToken, (req, res) => {
    const records = db.prepare(`
      SELECT r.*, s.name as student_name, s.matric_number 
      FROM attendance_records r
      JOIN students s ON r.student_id = s.student_id
      WHERE r.session_id = ?
    `).all(req.params.id);
    res.json({ success: true, data: records });
  });

  // --- Face Recognition Endpoints ---
  app.post('/api/face/register', authenticateToken, upload.single('face_image'), (req: any, res) => {
    // In a real app, we'd process the image and store encodings.
    // For this demo, we'll store the blob if provided, or just mark as registered.
    const { student_id } = req.body;
    if (req.user.role !== 'student' && req.user.id !== parseInt(student_id)) return res.sendStatus(403);
    
    try {
      // We'll store a placeholder for now to simulate registration
      db.prepare('UPDATE students SET face_encoding = ? WHERE student_id = ?').run(req.file?.buffer || Buffer.from('dummy-encoding'), student_id);
      res.json({ success: true, message: 'Facial data registered successfully' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  });

  app.post('/api/face/recognize', authenticateToken, upload.single('face_image'), (req: any, res) => {
    const { session_password, session_id } = req.body;
    const student_id = req.user.id;

    const session: any = db.prepare('SELECT * FROM attendance_sessions WHERE session_id = ? AND is_active = 1').get(session_id);
    if (!session || session.session_password !== session_password) {
      return res.status(400).json({ success: false, message: 'Invalid session or password' });
    }

    try {
      const stmt = db.prepare('INSERT INTO attendance_records (session_id, student_id, confidence_score) VALUES (?, ?, ?)');
      stmt.run(session_id, student_id, 95.5); // Simulated confidence
      res.json({ success: true, message: 'Attendance marked successfully' });
    } catch (error: any) {
      if (error.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ success: false, message: 'Attendance already marked for this session' });
      }
      res.status(400).json({ success: false, message: error.message });
    }
  });

  // --- Reporting ---
  app.get('/api/reports/course/:id/export', authenticateToken, (req, res) => {
    const records = db.prepare(`
      SELECT s.name, s.matric_number, c.course_name, ar.marked_at, ar.confidence_score
      FROM attendance_records ar
      JOIN students s ON ar.student_id = s.student_id
      JOIN attendance_sessions asess ON ar.session_id = asess.session_id
      JOIN courses c ON asess.course_id = c.course_id
      WHERE c.course_id = ?
    `).all(req.params.id);
    res.json({ success: true, data: records });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
