import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDB } from './config/db.js';
import { seedDatabase } from './config/seed.js';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import leaveRoutes from './routes/leaveRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import trustLeaderRoutes from './routes/trustLeaderRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: '*', // Allow all origins for testing
  credentials: true
}));

// Request body parser
app.use(express.json());

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api', trustLeaderRoutes); // /trust-members and /leaders
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);

// Base API route
app.get('/api', (req, res) => {
  res.json({ success: true, message: 'Hostel Management System API v1.0.0' });
});

// Serve Frontend Static Assets in Production
const frontendBuildPath = path.join(__dirname, '..', '..', 'frontend', 'dist');
app.use(express.static(frontendBuildPath));

// Fallback to React app router
app.get('*', (req, res) => {
  // If request is API, send 404
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found' });
  }
  res.sendFile(path.join(frontendBuildPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('Hostel ERP Backend is running! Front-end is not built yet (Run npm run build in frontend).');
    }
  });
});

// Start server
const startServer = async () => {
  // 1. Database connection
  await connectDB();
  
  // 2. Run Database Seeding
  await seedDatabase();

  // 3. Listen
  app.listen(PORT, () => {
    console.log(`🚀 Server running in dev mode on port ${PORT}`);
    console.log(`👉 Backend URL: http://localhost:${PORT}`);
  });
};

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
