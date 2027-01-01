import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLock, FiMail, FiArrowLeft, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        toast.success('Welcome back, Admin!');
        navigate('/admin/dashboard');
      } else {
        toast.error(result.message || 'Invalid administrative credentials.');
      }
    } catch (err) {
      console.error('Login error:', err);
      toast.error('An unexpected error occurred during authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020c1b] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-[#64ffda]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#4fc3f7]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Return to Portfolio Link */}
      <Link
        to="/"
        className="absolute top-6 left-6 inline-flex items-center space-x-2 text-xs font-mono text-[#8892b0] hover:text-[#64ffda] transition-colors"
      >
        <FiArrowLeft className="text-sm" />
        <span>Return to Portfolio</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-[#112240] border border-[#233554] rounded-2xl p-8 sm:p-10 shadow-2xl relative z-10"
      >
        {/* Header Icon */}
        <div className="w-14 h-14 rounded-2xl bg-[#0a192f] border border-[#64ffda]/30 flex items-center justify-center text-[#64ffda] mx-auto mb-6 shadow-inner">
          <FiShield className="w-7 h-7" />
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#e6f1ff]">Admin Portal</h1>
          <p className="text-xs font-mono text-[#8892b0] mt-1.5">
            Authenticate to manage portfolio data &amp; assets
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-mono uppercase text-[#ccd6f6] mb-2 tracking-wider">
              Admin Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full pl-10 pr-4 py-3 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] placeholder-[#8892b0]/40 focus:outline-none focus:border-[#64ffda] transition-colors"
              />
              <FiMail className="absolute left-3.5 top-3.5 text-[#8892b0] text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#ccd6f6] mb-2 tracking-wider">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-3 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] placeholder-[#8892b0]/40 focus:outline-none focus:border-[#64ffda] transition-colors"
              />
              <FiLock className="absolute left-3.5 top-3.5 text-[#8892b0] text-sm" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-sm hover:bg-[#64ffda] transition-all duration-300 shadow-lg shadow-[#4fc3f7]/20 flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer mt-6"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#233554] text-center text-xs font-mono text-[#8892b0]/60">
          Protected System &bull; Authorized Personnel Only
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
