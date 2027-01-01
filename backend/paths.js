const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const defaultBackendDir = __dirname;
const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : defaultBackendDir;

const dbPath = path.join(dataDir, 'portfolio.db');
const uploadsDir = path.join(dataDir, 'uploads');
const defaultUploadsDir = path.join(defaultBackendDir, 'uploads');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

module.exports = {
  dataDir,
  dbPath,
  uploadsDir,
  defaultUploadsDir
};
