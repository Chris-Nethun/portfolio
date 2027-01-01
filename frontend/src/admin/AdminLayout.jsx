import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, Navigate } from 'react-router-dom';
import {
  FiGrid,
  FiUser,
  FiFolder,
  FiCpu,
  FiBookOpen,
  FiAward,
  FiMail,
  FiLogOut,
  FiMenu,
  FiX,
  FiExternalLink,
  FiShield,
} from 'react-icons/fi';
import { FaLinkedin } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: FiGrid },
  { name: 'Profile & Bio', path: '/admin/profile', icon: FiUser },
  { name: 'Projects', path: '/admin/projects', icon: FiFolder },
  { name: 'Skills & Tech', path: '/admin/skills', icon: FiCpu },
  { name: 'Education', path: '/admin/education', icon: FiBookOpen },
  { name: 'Certifications', path: '/admin/certifications', icon: FiAward },
  { name: 'LinkedIn Import', path: '/admin/linkedin', icon: FaLinkedin },
  { name: 'Inquiries', path: '/admin/messages', icon: FiMail },
];

const AdminLayout = () => {
  const { isAuthenticated, loading, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // If loading, show initial spinner
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a192f] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#233554] border-t-[#64ffda] rounded-full animate-spin" />
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    logout();
    toast.success('Successfully signed out');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#0a192f] text-[#8892b0] flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between px-5 py-4 bg-[#020c1b] border-b border-[#233554] sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-[#112240] border border-[#64ffda] flex items-center justify-center text-[#64ffda]">
            <FiShield className="w-4 h-4" />
          </div>
          <span className="font-mono text-sm font-bold text-[#e6f1ff]">Admin Console</span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 text-[#64ffda] hover:text-white"
          aria-label="Toggle Navigation"
        >
          {mobileSidebarOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 h-screen w-64 bg-[#020c1b] border-r border-[#233554] flex flex-col justify-between z-30 transition-transform duration-300 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Logo / Title Area */}
          <div className="p-6 border-b border-[#233554]/80 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-[#112240] border border-[#64ffda] flex items-center justify-center text-[#64ffda] shadow-md shadow-[#64ffda]/10">
                <FiShield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-mono text-sm font-bold text-[#e6f1ff] leading-none">Console</h2>
                <span className="text-[10px] font-mono text-[#64ffda]">v1.0.0 Stable</span>
              </div>
            </div>
          </div>

          {/* Nav List */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-mono transition-all duration-200 ${
                      isActive
                        ? 'bg-[#112240] text-[#64ffda] font-semibold border border-[#64ffda]/40 shadow-sm'
                        : 'text-[#8892b0] hover:text-[#e6f1ff] hover:bg-[#112240]/50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Info & Footer Actions */}
        <div className="p-4 border-t border-[#233554]/80 space-y-3">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6] hover:text-[#64ffda] hover:border-[#64ffda]/50 transition-all"
          >
            <span>View Public Site</span>
            <FiExternalLink className="text-xs" />
          </Link>

          <div className="px-3 py-2 rounded-lg bg-[#112240] border border-[#233554]/60">
            <p className="text-[10px] font-mono text-[#8892b0]">Logged in as</p>
            <p className="text-xs font-mono text-[#e6f1ff] truncate">
              {user?.email || 'admin@portfolio.local'}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-mono transition-all cursor-pointer"
          >
            <FiLogOut className="text-sm" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Top Navbar for Desktop */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-[#0a192f]/90 backdrop-blur-md border-b border-[#233554] sticky top-0 z-20">
          <div className="flex items-center space-x-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[#64ffda]">
              Management Dashboard
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-[#8892b0] hover:text-[#64ffda] flex items-center space-x-1"
            >
              <span>Live Site</span>
              <FiExternalLink className="text-[10px]" />
            </Link>
            <div className="h-4 w-px bg-[#233554]" />
            <span className="text-xs font-mono text-[#ccd6f6]">{user?.email || 'Admin'}</span>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
