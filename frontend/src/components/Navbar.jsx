import React, { useState, useEffect } from 'react';
import { FiMenu, FiX, FiCode, FiArrowUpRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { IS_STATIC_MODE } from '../utils/api';

const navLinks = [
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Education', href: '#education' },
  { name: 'Certifications', href: '#certifications' },
  { name: 'Contact', href: '#contact' },
];

const Navbar = ({ profile }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollTo = (e, href) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      const topOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - topOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0a192f]/90 backdrop-blur-md border-b border-[#233554]/60 py-3 shadow-lg shadow-black/20'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
        {/* Brand / Logo */}
        <a
          href="#hero"
          onClick={(e) => handleScrollTo(e, '#hero')}
          className="group flex items-center space-x-2 text-xl font-bold tracking-tight text-[#e6f1ff]"
        >
          <span className="w-9 h-9 rounded-lg bg-[#112240] border border-[#64ffda]/40 flex items-center justify-center text-[#64ffda] group-hover:border-[#64ffda] transition-all">
            <FiCode className="w-5 h-5" />
          </span>
          <span className="font-mono text-base sm:text-lg">
            {profile?.name ? profile.name.split(' ')[0] : 'Portfolio'}
            <span className="text-[#64ffda]">.dev</span>
          </span>
        </a>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center space-x-8">
          <ul className="flex items-center space-x-6 font-mono text-xs tracking-wider uppercase">
            {navLinks.map((link, idx) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  onClick={(e) => handleScrollTo(e, link.href)}
                  className="text-[#ccd6f6] hover:text-[#64ffda] transition-colors py-1 flex items-center group"
                >
                  <span className="text-[#64ffda] text-[10px] mr-1.5 opacity-70 group-hover:opacity-100">
                    0{idx + 1}.
                  </span>
                  {link.name}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center space-x-3">
            <a
              href="#contact"
              onClick={(e) => handleScrollTo(e, '#contact')}
              className="px-4 py-2 text-xs font-mono font-medium rounded border border-[#64ffda] text-[#64ffda] hover:bg-[#64ffda]/10 transition-all duration-200"
            >
              Get In Touch
            </a>
            {!IS_STATIC_MODE && (
              <Link
                to="/admin/login"
                title="Admin Portal"
                className="p-2 text-xs text-[#8892b0] hover:text-[#64ffda] hover:bg-[#112240] rounded transition-all"
              >
                Admin
              </Link>
            )}
          </div>
        </div>

        {/* Mobile menu toggle button */}
        <div className="md:hidden flex items-center space-x-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#64ffda] hover:text-white focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0a192f]/98 backdrop-blur-xl border-b border-[#233554] px-6 pt-4 pb-8 space-y-4 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-200">
          <ul className="space-y-4 font-mono text-sm uppercase tracking-wider">
            {navLinks.map((link, idx) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  onClick={(e) => handleScrollTo(e, link.href)}
                  className="block text-[#ccd6f6] hover:text-[#64ffda] py-1 border-b border-[#112240]"
                >
                  <span className="text-[#64ffda] mr-2">0{idx + 1}.</span>
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          <div className="pt-2 flex flex-col space-y-3">
            <a
              href="#contact"
              onClick={(e) => handleScrollTo(e, '#contact')}
              className="w-full text-center py-2.5 text-xs font-mono font-medium rounded border border-[#64ffda] text-[#64ffda] hover:bg-[#64ffda]/10"
            >
              Get In Touch
            </a>
            {!IS_STATIC_MODE && (
              <Link
                to="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-xs font-mono text-[#8892b0] hover:text-[#64ffda]"
              >
                Admin Portal
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
