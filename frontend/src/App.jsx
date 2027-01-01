import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { IS_STATIC_MODE } from './utils/api';

// Public Pages
import Portfolio from './pages/Portfolio';
import CustomCursor from './components/CustomCursor';

// Lazy-loaded Admin Pages (only mounted in local / full-stack mode)
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const Dashboard = lazy(() => import('./admin/Dashboard'));
const ProfileManager = lazy(() => import('./admin/components/ProfileManager'));
const ProjectManager = lazy(() => import('./admin/components/ProjectManager'));
const ProjectForm = lazy(() => import('./admin/components/ProjectForm'));
const SkillsManager = lazy(() => import('./admin/components/SkillsManager'));
const EducationManager = lazy(() => import('./admin/components/EducationManager'));
const CertificationsManager = lazy(() => import('./admin/components/CertificationsManager'));
const MessagesManager = lazy(() => import('./admin/components/MessagesManager'));
const LinkedInImporter = lazy(() => import('./admin/components/LinkedInImporter'));

const AdminFallback = () => (
  <div className="min-h-screen bg-[#0a192f] flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-[#233554] border-t-[#64ffda] rounded-full animate-spin" />
  </div>
);

function App() {
  const appContent = (
    <>
      <CustomCursor />
      <Router basename={import.meta.env.BASE_URL}>
        {/* Toast Notification Container */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#112240',
              color: '#ccd6f6',
              border: '1px solid #233554',
              fontFamily: "'Inter', monospace",
              fontSize: '13px',
            },
            success: {
              iconTheme: {
                primary: '#64ffda',
                secondary: '#0a192f',
              },
            },
            error: {
              iconTheme: {
                primary: '#f87171',
                secondary: '#0a192f',
              },
            },
          }}
        />

        <Suspense fallback={<AdminFallback />}>
          <Routes>
            {/* Public Portfolio Route */}
            <Route path="/" element={<Portfolio />} />

            {/* Admin routes disabled completely in public static hosting mode */}
            {!IS_STATIC_MODE && (
              <>
                <Route path="/admin/login" element={<AdminLogin />} />

                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="profile" element={<ProfileManager />} />
                  <Route path="projects" element={<ProjectManager />} />
                  <Route path="projects/new" element={<ProjectForm />} />
                  <Route path="projects/edit/:id" element={<ProjectForm />} />
                  <Route path="skills" element={<SkillsManager />} />
                  <Route path="education" element={<EducationManager />} />
                  <Route path="certifications" element={<CertificationsManager />} />
                  <Route path="linkedin" element={<LinkedInImporter />} />
                  <Route path="messages" element={<MessagesManager />} />
                </Route>
              </>
            )}

            {/* Fallback to Portfolio */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </>
  );

  if (IS_STATIC_MODE) {
    return appContent;
  }

  return <AuthProvider>{appContent}</AuthProvider>;
}

export default App;
