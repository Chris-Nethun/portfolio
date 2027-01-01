import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaLinkedin, FaGithub, FaEnvelope, FaFileDownload, FaArrowDown } from 'react-icons/fa';
import { FiExternalLink } from 'react-icons/fi';
import toast from 'react-hot-toast';
import API, { getAssetUrl } from '../utils/api';

const Hero = ({ initialProfile }) => {
  const [profile, setProfile] = useState(initialProfile || null);
  const [loading, setLoading] = useState(!initialProfile);

  useEffect(() => {
    if (!initialProfile) {
      API.get('/profile')
        .then((res) => {
          setProfile(res.data?.data || res.data);
        })
        .catch((err) => {
          console.error('Error fetching hero profile:', err);
        })
        .finally(() => setLoading(false));
    } else {
      setProfile(initialProfile);
      setLoading(false);
    }
  }, [initialProfile]);

  const handleDownloadCV = () => {
    if (profile?.cv_path) {
      window.open(getAssetUrl(profile.cv_path), '_blank');
    } else {
      // Try direct API endpoint
      window.open('/api/profile/cv/download', '_blank');
    }
  };

  const handleScrollToProjects = (e) => {
    e.preventDefault();
    const element = document.getElementById('projects');
    if (element) {
      const offset = 80;
      const pos = element.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: pos, behavior: 'smooth' });
    }
  };

  const name = profile?.name || 'Chris Nethun';
  const title = profile?.title || 'Undergrad | Data Analytics | Data Science';
  const intro =
    profile?.hero_intro ||
    profile?.about ||
    'Third-year Computer Science & Statistics undergraduate at the University of Kelaniya and Financial Engineering undergraduate at the University of Colombo, focused on Data Science, Machine Learning, and turning complex data into clear business insights.';
  const imageSrc = profile?.profile_image ? getAssetUrl(profile.profile_image) : '/uploads/profiles/profile.jpg';

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-6 sm:px-10 overflow-hidden"
    >
      {/* Subtle background ambient gradients */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#64ffda]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-[#4fc3f7]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Left Column: Text & CTAs */}
        <motion.div
          className="lg:col-span-7 flex flex-col justify-center text-left"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex items-center space-x-2 mb-4"
          >
            <span className="h-px w-8 bg-[#64ffda]" />
            <span className="font-mono text-sm sm:text-base text-[#64ffda] tracking-wide font-medium">
              Hello world, my name is
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-[#e6f1ff] tracking-tight leading-tight"
          >
            {name}.
          </motion.h1>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-2xl sm:text-4xl lg:text-5xl font-bold text-[#8892b0] mt-3 leading-snug"
          >
            {title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="text-[#8892b0] text-base sm:text-lg max-w-2xl mt-6 leading-relaxed"
          >
            {intro}
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-wrap items-center gap-4 mt-8"
          >
            <button
              onClick={handleScrollToProjects}
              className="px-6 py-3.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-sm hover:bg-[#64ffda] transition-all duration-300 shadow-lg shadow-[#4fc3f7]/20 flex items-center space-x-2 cursor-pointer"
            >
              <span>View Projects</span>
              <FaArrowDown className="text-xs" />
            </button>

            <button
              onClick={handleDownloadCV}
              className="px-6 py-3.5 rounded-lg border border-[#64ffda] text-[#64ffda] hover:bg-[#64ffda]/10 font-mono text-sm transition-all duration-300 flex items-center space-x-2 cursor-pointer"
            >
              <FaFileDownload className="text-base" />
              <span>Download CV</span>
            </button>
          </motion.div>

          {/* Social Media Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="flex items-center space-x-6 mt-10"
          >
            {profile?.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8892b0] hover:text-[#64ffda] hover:-translate-y-1 transition-all duration-200 text-2xl"
                aria-label="LinkedIn Profile"
              >
                <FaLinkedin />
              </a>
            )}
            {profile?.github && (
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8892b0] hover:text-[#64ffda] hover:-translate-y-1 transition-all duration-200 text-2xl"
                aria-label="GitHub Profile"
              >
                <FaGithub />
              </a>
            )}
            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                className="text-[#8892b0] hover:text-[#64ffda] hover:-translate-y-1 transition-all duration-200 text-2xl"
                aria-label="Send Email"
              >
                <FaEnvelope />
              </a>
            )}
          </motion.div>
        </motion.div>

        {/* Right Column: Profile Picture with Glow Effect */}
        <motion.div
          className="lg:col-span-5 flex justify-center items-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div className="relative group">
            {/* Ambient Animated Glow Ring */}
            <div className="absolute -inset-1.5 bg-gradient-to-tr from-[#64ffda] to-[#4fc3f7] rounded-full blur-lg opacity-40 group-hover:opacity-75 transition duration-700 group-hover:duration-300 animate-pulse" />

            {/* Crisp High-Res Circular Portrait */}
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-full p-1.5 bg-[#112240] border-2 border-[#64ffda]/60 shadow-2xl overflow-hidden flex items-center justify-center">
              <img
                src={imageSrc}
                alt={name}
                decoding="async"
                onError={(e) => {
                  // Fallback avatar if local file not found
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80';
                }}
                className="w-full h-full object-cover object-center rounded-full transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>

            {/* Corner Decorative Tech Badge */}
            <div className="absolute -bottom-2 -right-2 bg-[#112240]/90 border border-[#64ffda]/50 backdrop-blur-md px-3.5 py-1.5 rounded-full font-mono text-[11px] text-[#64ffda] shadow-lg flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-[#64ffda] animate-ping" />
              <span>Seeking Data Internships</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
