const fs = require('fs');
const path = require('path');
const { db } = require('./database');
const { uploadsDir } = require('./paths');

const publicDir = path.join(__dirname, '..', 'frontend', 'public');
const dataOutDir = path.join(publicDir, 'data');
const uploadsOutDir = path.join(publicDir, 'uploads');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyDirClean(src, dest) {
  if (fs.existsSync(dest)) {
    fs.rmSync(dest, { recursive: true, force: true });
  }
  ensureDir(dest);
  if (!fs.existsSync(src)) return;

  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirClean(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function writeJson(filename, data) {
  const filePath = path.join(dataOutDir, filename);
  fs.writeFileSync(filePath, JSON.stringify({ success: true, data }, null, 2), 'utf8');
}

function exportStaticPortfolio() {
  // Flush WAL into main SQLite file so portfolio.db is always self-contained for Git
  try {
    db.pragma('wal_checkpoint(TRUNCATE)');
  } catch (err) {
    console.warn('WAL checkpoint warning:', err.message);
  }

  ensureDir(dataOutDir);

  // 1. Profile
  const profile = db.prepare('SELECT * FROM profile WHERE id = 1').get() || db.prepare('SELECT * FROM profile LIMIT 1').get() || null;
  writeJson('profile.json', profile);

  // 2. Skills (grouped by category)
  const categories = db.prepare('SELECT * FROM skill_categories ORDER BY display_order ASC, id ASC').all();
  const skillsStmt = db.prepare('SELECT * FROM skills WHERE category_id = ? ORDER BY display_order ASC, id ASC');
  const groupedSkills = categories.map((cat) => ({
    ...cat,
    skills: skillsStmt.all(cat.id),
  }));
  writeJson('skills.json', groupedSkills);

  // 3. Projects (with attached files)
  const projects = db.prepare('SELECT * FROM projects ORDER BY display_order ASC, created_at DESC').all();
  const filesStmt = db.prepare('SELECT * FROM project_files WHERE project_id = ? ORDER BY id ASC');
  const projectsWithFiles = projects.map((proj) => ({
    ...proj,
    files: filesStmt.all(proj.id),
  }));
  writeJson('projects.json', projectsWithFiles);

  // 4. Experience
  const experience = db.prepare('SELECT * FROM experience ORDER BY display_order ASC, id ASC').all();
  writeJson('experience.json', experience);

  // 5. Education
  const education = db.prepare('SELECT * FROM education ORDER BY display_order ASC, id ASC').all();
  writeJson('education.json', education);

  // 6. Certifications
  const certifications = db.prepare('SELECT * FROM certifications ORDER BY display_order ASC, id ASC').all();
  writeJson('certifications.json', certifications);

  // 7. Copy uploads (profile photo, CV, project thumbnails & files, cert PDFs)
  copyDirClean(uploadsDir, uploadsOutDir);

  console.log('Static portfolio export completed successfully:');
  console.log(`  - Profile: ${profile ? profile.name : 'none'}`);
  console.log(`  - Skill categories: ${groupedSkills.length}`);
  console.log(`  - Projects: ${projectsWithFiles.length}`);
  console.log(`  - Experience: ${experience.length}`);
  console.log(`  - Education: ${education.length}`);
  console.log(`  - Certifications: ${certifications.length}`);
  console.log(`  - Data output: ${dataOutDir}`);
  console.log(`  - Uploads output: ${uploadsOutDir}`);
}

exportStaticPortfolio();
