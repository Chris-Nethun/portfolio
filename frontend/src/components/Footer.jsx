import React from 'react';
import { FaLinkedin, FaGithub, FaEnvelope, FaHeart } from 'react-icons/fa';
import { FiArrowUp } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { IS_STATIC_MODE } from '../utils/api';

const Footer = ({ profile }) => {
  const currentYear = new Date().getFullYear();
  const name = profile?.name || 'Data Science Specialist';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#020c1b] border-t border-[#233554]/60 py-12 px-6 sm:px-10">
      <div className="max-w-7xl mx-auto flex flex-col items-center justify-between space-y-6 sm:space-y-0 sm:flex-row">
        {/* Left Side: Branding & Copyright */}
        <div className="text-center sm:text-left">
          <p className="text-sm font-medium text-[#e6f1ff]">
            {name} <span className="text-[#64ffda]">|</span> Quantitative &amp; Analytics Portfolio
          </p>
          <p className="text-xs text-[#8892b0] mt-1 flex items-center justify-center sm:justify-start space-x-1">
            <span>Crafted with</span>
            <FaHeart className="text-[#64ffda] text-[10px]" />
            <span>using React, Tailwind CSS &amp; Vite</span>
          </p>
        </div>

        {/* Social Icons & Back to Top */}
        <div className="flex items-center space-x-6">
          {profile?.linkedin && (
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#8892b0] hover:text-[#64ffda] transition-colors text-lg"
              aria-label="LinkedIn"
            >
              <FaLinkedin />
            </a>
          )}
          {profile?.github && (
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#8892b0] hover:text-[#64ffda] transition-colors text-lg"
              aria-label="GitHub"
            >
              <FaGithub />
            </a>
          )}
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              className="text-[#8892b0] hover:text-[#64ffda] transition-colors text-lg"
              aria-label="Email"
            >
              <FaEnvelope />
            </a>
          )}

          <div className="h-4 w-px bg-[#233554]" />

          <button
            onClick={scrollToTop}
            title="Return to top"
            className="w-9 h-9 rounded-lg bg-[#112240] border border-[#233554] text-[#8892b0] hover:text-[#64ffda] hover:border-[#64ffda] flex items-center justify-center transition-all cursor-pointer"
          >
            <FiArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-[#112240] flex flex-col sm:flex-row items-center justify-between text-xs text-[#8892b0]/60 font-mono">
        <p>&copy; {currentYear} All Rights Reserved.</p>
        {!IS_STATIC_MODE && (
          <div className="flex space-x-4 mt-2 sm:mt-0">
            <Link to="/admin/login" className="hover:text-[#64ffda] transition-colors">
              Administrative Access
            </Link>
          </div>
        )}
      </div>
    </footer>
  );
};

export default Footer;
