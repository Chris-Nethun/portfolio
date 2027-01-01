const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { uploadsDir: uploadsBase } = require('../paths');

const profilesDir = path.join(uploadsBase, 'profiles');
const cvDir = path.join(uploadsBase, 'cv');
const projectsDir = path.join(uploadsBase, 'projects');
const certsDir = path.join(uploadsBase, 'certifications');

// Ensure directories exist
[profilesDir, cvDir, projectsDir, certsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Helper filename generator
const generateFilename = (file) => {
  const sanitized = path.basename(file.originalname).replace(/[^a-zA-Z0-9.-]/g, '_');
  return `${Date.now()}-${Math.round(Math.random() * 1e6)}-${sanitized}`;
};

// Storage engines
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, profilesDir),
  filename: (req, file, cb) => cb(null, generateFilename(file))
});

const cvStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, cvDir),
  filename: (req, file, cb) => cb(null, generateFilename(file))
});

const projectStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, projectsDir),
  filename: (req, file, cb) => cb(null, generateFilename(file))
});

const certStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, certsDir),
  filename: (req, file, cb) => cb(null, generateFilename(file))
});

// File filters
const imageFileFilter = (req, file, cb) => {
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.includes(ext) || file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (jpg, jpeg, png, webp, gif) are allowed!'), false);
  }
};

const pdfFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.pdf' || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

const projectFilesFilter = (req, file, cb) => {
  const allowedExts = [
    '.pdf', '.xlsx', '.xls', '.csv', '.py', '.r', '.ipynb',
    '.pptx', '.ppt', '.doc', '.docx', '.jpg', '.jpeg', '.png',
    '.gif', '.zip', '.txt', '.json', '.html', '.md'
  ];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${ext} is not allowed for project files!`), false);
  }
};

const certDocFilter = (req, file, cb) => {
  const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExts.includes(ext) || file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image or PDF files are allowed for certifications!'), false);
  }
};

// Multer upload instances
const uploadProfileImage = multer({
  storage: profileStorage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: imageFileFilter
});

const uploadCV = multer({
  storage: cvStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: pdfFileFilter
});

const uploadProjectThumbnail = multer({
  storage: projectStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: imageFileFilter
});

const uploadProjectFiles = multer({
  storage: projectStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB each
  fileFilter: projectFilesFilter
});

const uploadCertificationFiles = multer({
  storage: certStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: certDocFilter
});

module.exports = {
  uploadProfileImage,
  uploadCV,
  uploadProjectThumbnail,
  uploadProjectFiles,
  uploadCertificationFiles
};
