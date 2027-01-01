import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Experience from '../components/Experience';
import Education from '../components/Education';
import Certifications from '../components/Certifications';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import InteractiveBackground from '../components/InteractiveBackground';
import API from '../utils/api';

const Portfolio = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/profile')
      .then((res) => {
        const data = res.data?.data || res.data;
        if (data && (data.name || data.title)) {
          setProfile(data);
        }
      })
      .catch((err) => {
        console.error('Failed to load profile in Portfolio page:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0a192f] text-[#8892b0] flex flex-col selection:bg-[#64ffda]/20 selection:text-[#64ffda]">
      {/* Mouse-Reactive Neural Constellation Background */}
      <InteractiveBackground />

      {/* Navigation */}
      <Navbar profile={profile} />

      {/* Main Single-page Content */}
      <main className="relative z-10 flex-1">
        <Hero initialProfile={profile} />
        <About profile={profile} />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Certifications />
        <Contact profile={profile} />
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Footer profile={profile} />
      </div>
    </div>
  );
};

export default Portfolio;
