# Professional Data Science & Analytics Portfolio

A modern, professional, responsive personal portfolio website for showcasing technical skills, academic background, projects, and professional development in Data Science, Data Analytics, Machine Learning, and Financial Engineering.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 8, Tailwind CSS v4, Framer Motion, React Router v6 |
| **Backend** | Node.js, Express.js |
| **Database** | SQLite (better-sqlite3) |
| **Auth** | JWT (jsonwebtoken) + bcryptjs |
| **File Uploads** | Multer (local storage) |
| **Icons** | React Icons (Feather, Font Awesome) |
| **Notifications** | React Hot Toast |
| **Drag & Drop** | React Dropzone |

## Getting Started

### Prerequisites
- Node.js v18+ installed
- npm or yarn

### 1. Start the Backend

```bash
cd backend
npm install        # First time only
node server.js
```

The backend runs on **http://localhost:5000**

### 2. Start the Frontend

```bash
cd frontend
npm install        # First time only
npm run dev
```

The frontend runs on **http://localhost:5173**

### 3. Access the Website

- **Public Portfolio**: http://localhost:5173
- **Admin Dashboard**: http://localhost:5173/admin/login

### Default Admin Credentials

| Field | Value |
|-------|-------|
| Email | `admin@portfolio.com` |
| Password | `Admin@123456` |

> ⚠️ Change these credentials in `backend/.env` before deploying to production.

## Project Structure

```
Portfolio/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── database.js            # SQLite setup & seed data
│   ├── .env                   # Environment variables
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication
│   │   └── upload.js          # Multer file upload configs
│   ├── routes/
│   │   ├── auth.js            # Login & token verification
│   │   ├── profile.js         # Profile, image, CV management
│   │   ├── projects.js        # CRUD + file attachments
│   │   ├── skills.js          # Skill categories & skills
│   │   ├── education.js       # Education timeline
│   │   ├── certifications.js  # Certifications & achievements
│   │   └── contact.js         # Contact form messages
│   ├── uploads/               # Uploaded files storage
│   │   ├── profiles/          # Profile pictures
│   │   ├── projects/          # Project thumbnails & files
│   │   ├── cv/                # CV/Resume documents
│   │   └── certifications/    # Certification images/docs
│   └── test.js                # Integration test suite
│
├── frontend/
│   ├── vite.config.js         # Vite + Tailwind + proxy config
│   ├── index.html             # HTML entry with fonts
│   └── src/
│       ├── App.jsx            # Router & layout
│       ├── main.jsx           # React entry point
│       ├── index.css          # Tailwind + custom styles
│       ├── utils/api.js       # Axios API client
│       ├── context/AuthContext.jsx
│       ├── pages/Portfolio.jsx       # Main portfolio page
│       ├── components/               # Public UI sections
│       │   ├── Navbar.jsx
│       │   ├── Hero.jsx
│       │   ├── About.jsx
│       │   ├── Skills.jsx
│       │   ├── Projects.jsx
│       │   ├── ProjectModal.jsx
│       │   ├── Education.jsx
│       │   ├── Certifications.jsx
│       │   ├── Contact.jsx
│       │   └── Footer.jsx
│       └── admin/                    # Admin dashboard
│           ├── AdminLogin.jsx
│           ├── AdminLayout.jsx
│           ├── Dashboard.jsx
│           └── components/
│               ├── ProfileManager.jsx
│               ├── ProjectManager.jsx
│               ├── ProjectForm.jsx
│               ├── SkillsManager.jsx
│               ├── EducationManager.jsx
│               ├── CertificationsManager.jsx
│               └── MessagesManager.jsx
│
└── README.md
```

## Admin Dashboard Features

- **Profile Management**: Edit name, title, bio, social links, upload profile picture & CV
- **Project Management**: Full CRUD with thumbnail uploads, multiple file attachments (PDF, CSV, IPYNB, XLSX, etc.), category filtering
- **Skills Management**: Add/edit/delete skill categories and individual skills with proficiency levels
- **Education Management**: Add/edit/delete academic qualifications
- **Certifications Management**: Manage certificates with image and document uploads
- **Messages**: View contact form submissions, mark as read, delete

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Admin login |
| GET | `/api/auth/verify` | Yes | Verify token |
| GET | `/api/profile` | No | Get profile |
| PUT | `/api/profile` | Yes | Update profile |
| POST | `/api/profile/image` | Yes | Upload profile picture |
| POST | `/api/profile/cv` | Yes | Upload CV |
| GET | `/api/profile/cv/download` | No | Download CV |
| GET | `/api/projects` | No | List projects |
| POST | `/api/projects` | Yes | Create project |
| PUT | `/api/projects/:id` | Yes | Update project |
| DELETE | `/api/projects/:id` | Yes | Delete project |
| POST | `/api/projects/:id/files` | Yes | Upload project files |
| DELETE | `/api/projects/:id/files/:fileId` | Yes | Delete project file |
| GET | `/api/skills` | No | List skills |
| POST | `/api/skills/categories` | Yes | Create category |
| POST | `/api/skills` | Yes | Add skill |
| GET | `/api/education` | No | List education |
| POST | `/api/education` | Yes | Add education |
| GET | `/api/certifications` | No | List certifications |
| POST | `/api/certifications` | Yes | Add certification |
| POST | `/api/contact` | No | Submit contact form |
| GET | `/api/contact/messages` | Yes | List messages |

## Production Deployment

1. Update `backend/.env` with a secure `JWT_SECRET` and strong admin password
2. Build the frontend: `cd frontend && npm run build`
3. Serve the `frontend/dist` folder with a static server or configure Express to serve it
4. Use a process manager like PM2 for the backend
5. Set up HTTPS with a reverse proxy (nginx)

## License

MIT
