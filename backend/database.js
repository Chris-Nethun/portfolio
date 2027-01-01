const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { dbPath } = require('./paths');

// Ensure environment variables are loaded
dotenv.config();

const db = new Database(dbPath);

// Enable WAL mode and foreign keys for performance and referential integrity
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDatabase() {
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY,
      name TEXT,
      title TEXT,
      about TEXT,
      email TEXT,
      phone TEXT,
      location TEXT,
      linkedin TEXT,
      github TEXT,
      profile_image TEXT DEFAULT 'profiles/profile.jpg',
      cv_path TEXT,
      hero_intro TEXT,
      contact_message TEXT
    );

    CREATE TABLE IF NOT EXISTS skill_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER REFERENCES skill_categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      proficiency INTEGER DEFAULT 80,
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT,
      short_description TEXT,
      detailed_description TEXT,
      technologies TEXT,
      objectives TEXT,
      findings TEXT,
      completion_date TEXT,
      thumbnail TEXT,
      github_url TEXT,
      demo_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS project_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id TEXT REFERENCES projects(id) ON DELETE CASCADE,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_type TEXT,
      file_size INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS education (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      degree TEXT NOT NULL,
      field TEXT,
      university TEXT,
      start_year TEXT,
      end_year TEXT,
      description TEXT,
      coursework TEXT,
      achievements TEXT,
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS certifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      issuer TEXT,
      date_obtained TEXT,
      description TEXT,
      image_path TEXT,
      document_path TEXT,
      credential_url TEXT,
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS experience (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT,
      start_date TEXT,
      end_date TEXT,
      description TEXT,
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      is_read INTEGER DEFAULT 0
    );
  `);

  // Safe migrations for existing databases
  const profileCols = db.prepare('PRAGMA table_info(profile)').all().map((c) => c.name);
  if (!profileCols.includes('phone')) {
    db.exec('ALTER TABLE profile ADD COLUMN phone TEXT');
  }
  if (!profileCols.includes('location')) {
    db.exec('ALTER TABLE profile ADD COLUMN location TEXT');
  }

  // Seed Profile
  const profileCount = db.prepare('SELECT COUNT(*) as count FROM profile').get().count;
  if (profileCount === 0) {
    const insertProfile = db.prepare(`
      INSERT INTO profile (id, name, title, about, email, phone, location, linkedin, github, profile_image, cv_path, hero_intro, contact_message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertProfile.run(
      1,
      'Chris Nethun',
      'Undergrad | Data Analytics | Data Science',
      'Third-year Computer Science & Statistics undergraduate at the University of Kelaniya and Financial Engineering undergraduate at the University of Colombo, with a strong focus on Data Science and Machine Learning. Passionate about turning complex data into clear business insights. Currently seeking internship opportunities in Data Analytics and Data Science.',
      'nethunathukorala@gmail.com',
      '+94 78 660 9021',
      'Colombo, Western Province, Sri Lanka',
      'https://www.linkedin.com/in/chris-nethun',
      'https://github.com/Chris-Nethun',
      'profiles/profile.jpg',
      null,
      'Third-year Computer Science & Statistics undergraduate at the University of Kelaniya and Financial Engineering undergraduate at the University of Colombo, focused on Data Science, Machine Learning, and turning complex data into clear business insights.',
      'Currently seeking internship opportunities in Data Analytics and Data Science. Feel free to reach out for internships, collaborations, project inquiries, or data science discussions!'
    );
  }

  // Seed Skill Categories & Skills
  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM skill_categories').get().count;
  if (categoryCount === 0) {
    const seedCategories = [
      {
        name: 'Programming Languages',
        order: 1,
        skills: [
          { name: 'Python', proficiency: 90, order: 1 },
          { name: 'R', proficiency: 85, order: 2 },
          { name: 'Java', proficiency: 80, order: 3 },
          { name: 'C#', proficiency: 75, order: 4 }
        ]
      },
      {
        name: 'Data Analytics & Visualization',
        order: 2,
        skills: [
          { name: 'Excel', proficiency: 90, order: 1 },
          { name: 'Power BI', proficiency: 85, order: 2 },
          { name: 'SQL', proficiency: 88, order: 3 },
          { name: 'Tableau', proficiency: 82, order: 4 }
        ]
      },
      {
        name: 'Data Science & Machine Learning',
        order: 3,
        skills: [
          { name: 'Pandas', proficiency: 90, order: 1 },
          { name: 'NumPy', proficiency: 88, order: 2 },
          { name: 'Scikit-learn', proficiency: 85, order: 3 },
          { name: 'SciPy', proficiency: 80, order: 4 },
          { name: 'Statistical Analysis', proficiency: 85, order: 5 },
          { name: 'Regression Analysis', proficiency: 85, order: 6 },
          { name: 'Time Series Analysis', proficiency: 82, order: 7 }
        ]
      },
      {
        name: 'Full-Stack Web Development',
        order: 4,
        skills: [
          { name: 'HTML5', proficiency: 90, order: 1 },
          { name: 'CSS3', proficiency: 88, order: 2 },
          { name: 'JavaScript', proficiency: 88, order: 3 },
          { name: 'TypeScript', proficiency: 82, order: 4 },
          { name: 'React', proficiency: 86, order: 5 },
          { name: 'Tailwind CSS', proficiency: 88, order: 6 },
          { name: 'Node.js', proficiency: 84, order: 7 },
          { name: 'Express.js', proficiency: 84, order: 8 },
          { name: 'Vite', proficiency: 82, order: 9 },
          { name: 'SQLite', proficiency: 85, order: 10 },
          { name: 'REST APIs', proficiency: 85, order: 11 }
        ]
      },
      {
        name: 'Development Tools',
        order: 5,
        skills: [
          { name: 'Git/GitHub', proficiency: 85, order: 1 },
          { name: 'VS Code', proficiency: 90, order: 2 },
          { name: 'IntelliJ IDEA', proficiency: 80, order: 3 },
          { name: 'Jupyter Notebook', proficiency: 90, order: 4 },
          { name: 'Google Colab', proficiency: 88, order: 5 }
        ]
      }
    ];

    const insertCategory = db.prepare('INSERT INTO skill_categories (name, display_order) VALUES (?, ?)');
    const insertSkill = db.prepare('INSERT INTO skills (category_id, name, proficiency, display_order) VALUES (?, ?, ?, ?)');

    const transaction = db.transaction((categories) => {
      for (const cat of categories) {
        const info = insertCategory.run(cat.name, cat.order);
        const categoryId = info.lastInsertRowid;
        for (const skill of cat.skills) {
          insertSkill.run(categoryId, skill.name, skill.proficiency, skill.order);
        }
      }
    });

    transaction(seedCategories);
  }

  // Seed Education
  const educationCount = db.prepare('SELECT COUNT(*) as count FROM education').get().count;
  if (educationCount === 0) {
    const insertEducation = db.prepare(`
      INSERT INTO education (degree, field, university, start_year, end_year, description, coursework, achievements, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertEducation.run(
      'Bachelor of Science (BSc)',
      'Statistics | Computer Science | Pure Mathematics',
      'University of Kelaniya, Sri Lanka',
      'Mar 2024',
      'Present',
      'Third-year undergraduate focusing on Statistics, Computer Science, and Pure Mathematics, with applied research in Statistical Modelling, Survey Design, and Machine Learning.',
      'Statistical Modelling, Data Structures & Algorithms, Machine Learning, Database Management Systems, Probability & Statistics, Pure Mathematics',
      'Undergraduate',
      1
    );

    insertEducation.run(
      'Bachelor of Science (BSc) in Financial Engineering',
      'Financial Engineering & Business Intelligence Systems',
      'University of Colombo',
      'Jan 2024',
      'Present',
      'Undergraduate focusing on quantitative finance, risk modeling, econometrics, and data-driven business intelligence systems.',
      'Financial Engineering, Econometrics, Risk Modeling, Portfolio Optimization, Quantitative Analysis, Business Intelligence',
      'Undergraduate',
      2
    );

    insertEducation.run(
      'Secondary Education',
      'G.C.E. Advanced Level & Ordinary Level',
      'De Mazenod College',
      'Jan 2008',
      'Jan 2021',
      'Completed primary and secondary education at De Mazenod College, building a strong analytical foundation in Mathematics and Sciences.',
      'Combined Mathematics, Physics, Chemistry',
      '',
      3
    );
  }

  // Seed Experience
  const experienceCount = db.prepare('SELECT COUNT(*) as count FROM experience').get().count;
  if (experienceCount === 0) {
    const insertExp = db.prepare(`
      INSERT INTO experience (title, company, location, start_date, end_date, description, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertExp.run(
      'Mathematics Tutor',
      'Easy English Academy',
      'Sri Lanka',
      'Mar 2025',
      'Present',
      'Delivering structured mathematics instruction and problem-solving guidance, helping students build strong quantitative reasoning and analytical foundations.',
      1
    );

    insertExp.run(
      'Stores and Admin Assistant',
      'Iceman Distributors (Pvt) Ltd',
      'Sri Lanka',
      'Mar 2023',
      'May 2024',
      'Managed inventory records, stock coordination, and day-to-day administrative operations to support smooth distribution workflows.',
      2
    );
  }
}

// Function to initialize or update admin credentials
function initAdmin(email, password) {
  if (!email || !password) return;

  const existing = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
  if (!existing) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(email, hash);
    console.log(`Admin account initialized for ${email}`);
  }
}

// Run initial database setup
initDatabase();
initAdmin(process.env.ADMIN_EMAIL || 'admin@portfolio.com', process.env.ADMIN_PASSWORD || 'Admin@123456');

module.exports = {
  db,
  initAdmin
};
