const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const { db, initAdmin } = require('./database');
const { uploadsDir, defaultUploadsDir } = require('./paths');

// Import routes
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const projectRoutes = require('./routes/projects');
const skillsRoutes = require('./routes/skills');
const educationRoutes = require('./routes/education');
const experienceRoutes = require('./routes/experience');
const certificationRoutes = require('./routes/certifications');
const contactRoutes = require('./routes/contact');
const linkedinRoutes = require('./routes/linkedin');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000'
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, postman)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
        return callback(null, true);
      }
      return callback(null, true); // Permissive in development
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Body parsers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files from uploads directory
app.use('/uploads', express.static(uploadsDir));
if (uploadsDir !== defaultUploadsDir && fs.existsSync(defaultUploadsDir)) {
  app.use('/uploads', express.static(defaultUploadsDir));
}

const frontendDistDir = path.join(__dirname, '..', 'frontend', 'dist');
const hasFrontendBuild = fs.existsSync(path.join(frontendDistDir, 'index.html'));

// Health check / welcome route
if (!hasFrontendBuild) {
  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Portfolio Backend API is running smoothly.',
      version: '1.0.0'
    });
  });
}

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/education', educationRoutes);
app.use('/api/experience', experienceRoutes);
app.use('/api/certifications', certificationRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/linkedin', linkedinRoutes);

// Serve built frontend in production (or when frontend/dist exists)
if (hasFrontendBuild) {
  app.use(express.static(frontendDistDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      return res.sendFile(path.join(frontendDistDir, 'index.html'));
    }
    next();
  });
}

// 404 Route Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Application Error:', err);

  // Handle Multer file upload errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size limit exceeded.'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Too many files or unexpected field name.'
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Seed admin user and start server
function startServer() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@portfolio.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

    initAdmin(adminEmail, adminPassword);

    const server = app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`Portfolio Backend Server running on port ${PORT}`);
      console.log(`URL: http://localhost:${PORT}`);
      console.log(`Static uploads at: http://localhost:${PORT}/uploads`);
      console.log(`Admin user: ${adminEmail}`);
      console.log(`===============================================`);
    });

    return server;
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start if not required as a module
if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
