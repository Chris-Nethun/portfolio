import React from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiCpu, FiDatabase, FiLayers } from 'react-icons/fi';
import { FaChartPie, FaBrain, FaCalculator } from 'react-icons/fa';
import { getAssetUrl } from '../utils/api';

const keyInterests = [
  {
    icon: <FiDatabase className="w-6 h-6 text-[#64ffda]" />,
    title: 'Data Science & Big Data',
    description: 'Transforming raw telemetry and relational data into clean, reproducible pipelines and statistical models.',
  },
  {
    icon: <FaBrain className="w-6 h-6 text-[#4fc3f7]" />,
    title: 'Machine Learning & AI',
    description: 'Designing supervised, unsupervised, and deep learning algorithms for forecasting, NLP, and classification.',
  },
  {
    icon: <FiTrendingUp className="w-6 h-6 text-[#64ffda]" />,
    title: 'Financial Analytics & Modeling',
    description: 'Stochastic modeling, risk metrics, portfolio optimization, algorithmic strategies, and time series econometrics.',
  },
  {
    icon: <FaChartPie className="w-6 h-6 text-[#4fc3f7]" />,
    title: 'Interactive Dashboards',
    description: 'Developing high-clarity Power BI, Tableau, and custom web dashboards for executives and decision-makers.',
  },
];

const About = ({ profile }) => {
  const aboutText =
    profile?.about ||
    'Third-year Computer Science & Statistics undergraduate at the University of Kelaniya and Financial Engineering undergraduate at the University of Colombo, with a strong focus on Data Science and Machine Learning. Passionate about turning complex data into clear business insights. Currently seeking internship opportunities in Data Analytics and Data Science.';

  const imageSrc = profile?.profile_image ? getAssetUrl(profile.profile_image) : '/uploads/profiles/profile.jpg';

  return (
    <section id="about" className="py-24 px-6 sm:px-10 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex items-center space-x-4 mb-12"
      >
        <span className="font-mono text-sm sm:text-base text-[#64ffda]">01.</span>
        <h2 className="text-2xl sm:text-4xl font-bold text-[#e6f1ff]">About Me</h2>
        <div className="h-px bg-[#233554] flex-1 max-w-xs sm:max-w-md" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Side: Text Story */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-7 space-y-6 text-[#8892b0] text-base leading-relaxed"
        >
          <div className="p-6 sm:p-8 bg-[#112240] rounded-xl border border-[#233554]/70 shadow-xl">
            <h3 className="text-xl font-bold text-[#e6f1ff] mb-4">
              Pioneering Data Intelligence &amp; Quantitative Solutions
            </h3>
            <p className="whitespace-pre-line text-[#ccd6f6]">{aboutText}</p>

            <div className="mt-6 pt-6 border-t border-[#233554] grid grid-cols-2 sm:grid-cols-3 gap-4 font-mono text-xs text-[#64ffda]">
              <div className="flex items-center space-x-2">
                <span className="text-[#64ffda]">▹</span>
                <span>Quantitative Research</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[#64ffda]">▹</span>
                <span>Statistical Modeling</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[#64ffda]">▹</span>
                <span>Machine Learning</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[#64ffda]">▹</span>
                <span>Risk Analytics</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[#64ffda]">▹</span>
                <span>Data Pipelines</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[#64ffda]">▹</span>
                <span>BI Visualization</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Side: Visual Image & Framing */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-5 flex flex-col items-center"
        >
          <div className="relative group w-full max-w-sm">
            {/* Outline Frame offset effect */}
            <div className="absolute top-4 left-4 w-full h-full border-2 border-[#64ffda] rounded-xl group-hover:top-2 group-hover:left-2 transition-all duration-300" />
            <div className="relative z-10 rounded-xl overflow-hidden bg-[#112240] border border-[#233554] shadow-2xl">
              <img
                src={imageSrc}
                alt="About Portrait"
                decoding="async"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80';
                }}
                className="w-full h-80 object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="p-4 bg-[#112240]/90 backdrop-blur-sm border-t border-[#233554]">
                <p className="font-mono text-xs text-[#64ffda] text-center">
                  Dual-Degree: CS &amp; Statistics | Financial Eng.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Cards for Key Interests */}
      <div className="mt-16">
        <h3 className="text-xl font-bold text-[#e6f1ff] mb-8 font-mono flex items-center space-x-2">
          <span className="text-[#64ffda]">//</span>
          <span>Core Competency Pillars</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {keyInterests.map((interest, idx) => (
            <motion.div
              key={interest.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="group h-full"
            >
              <div className="h-full bg-[#112240] p-6 rounded-xl border border-[#233554] group-hover:border-[#64ffda]/40 group-hover:shadow-xl group-hover:shadow-[#64ffda]/5 transition-[border-color,box-shadow] duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center mb-4">
                    {interest.icon}
                  </div>
                  <h4 className="text-lg font-semibold text-[#e6f1ff] mb-2">{interest.title}</h4>
                  <p className="text-sm text-[#8892b0] leading-relaxed">{interest.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
