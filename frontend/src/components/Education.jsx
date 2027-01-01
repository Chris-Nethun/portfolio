import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiBookOpen, FiCalendar, FiMapPin, FiAward, FiBook } from 'react-icons/fi';
import { FaGraduationCap } from 'react-icons/fa';
import API from '../utils/api';

const fallbackEducation = [
  {
    id: 1,
    degree: 'Bachelor of Science (BSc)',
    field: 'Statistics | Computer Science | Pure Mathematics',
    university: 'University of Kelaniya, Sri Lanka',
    start_year: 'Mar 2024',
    end_year: 'Present',
    description:
      'Third-year undergraduate focusing on Statistics, Computer Science, and Pure Mathematics, with applied research in Statistical Modelling, Survey Design, and Machine Learning.',
    coursework:
      'Statistical Modelling, Data Structures & Algorithms, Machine Learning, Database Management Systems, Probability & Statistics, Pure Mathematics',
    achievements: 'Undergraduate',
  },
  {
    id: 2,
    degree: 'Bachelor of Science (BSc) in Financial Engineering',
    field: 'Financial Engineering & Business Intelligence Systems',
    university: 'University of Colombo',
    start_year: 'Jan 2024',
    end_year: 'Present',
    description:
      'Undergraduate focusing on quantitative finance, risk modeling, econometrics, and data-driven business intelligence systems.',
    coursework:
      'Financial Engineering, Econometrics, Risk Modeling, Portfolio Optimization, Quantitative Analysis, Business Intelligence',
    achievements: 'Undergraduate',
  },
  {
    id: 3,
    degree: 'Secondary Education',
    field: 'G.C.E. Advanced Level & Ordinary Level',
    university: 'De Mazenod College',
    start_year: 'Jan 2008',
    end_year: 'Jan 2021',
    description:
      'Completed primary and secondary education at De Mazenod College, building a strong analytical foundation in Mathematics and Sciences.',
    coursework: 'Combined Mathematics, Physics, Chemistry',
    achievements: '',
  },
];

const Education = () => {
  const [educationList, setEducationList] = useState(fallbackEducation);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/education')
      .then((res) => {
        const raw = res.data?.data || res.data;
        if (Array.isArray(raw) && raw.length > 0) {
          setEducationList(raw);
        }
      })
      .catch((err) => {
        console.error('Failed to load education data:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="education" className="py-24 px-6 sm:px-10 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex items-center space-x-4 mb-16"
      >
        <span className="font-mono text-sm sm:text-base text-[#64ffda]">05.</span>
        <h2 className="text-2xl sm:text-4xl font-bold text-[#e6f1ff]">Education &amp; Academic Timeline</h2>
        <div className="h-px bg-[#233554] flex-1 max-w-xs sm:max-w-md" />
      </motion.div>

      {/* Vertical Timeline */}
      <div className="relative">
        {/* Central Timeline Line (Desktop centered, Mobile on left) */}
        <div className="absolute left-4 md:left-1/2 top-4 bottom-4 w-0.5 bg-[#233554] transform md:-translate-x-1/2" />

        <div className="space-y-12 sm:space-y-16">
          {educationList.map((item, idx) => {
            const isEven = idx % 2 === 0;
            const courseworkTags = (
              typeof item.coursework === 'string'
                ? item.coursework.split(',')
                : Array.isArray(item.coursework)
                ? item.coursework
                : []
            )
              .map((c) => c.trim())
              .filter(Boolean);

            return (
              <div
                key={item.id}
                className={`relative flex flex-col md:flex-row items-start ${
                  isEven ? 'md:flex-row-reverse' : ''
                }`}
              >
                {/* Timeline Center Node Icon */}
                <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full bg-[#112240] border-2 border-[#64ffda] shadow-lg flex items-center justify-center z-10">
                  <FaGraduationCap className="text-[#64ffda] text-base" />
                </div>

                {/* Content Card */}
                <motion.div
                  initial={{ opacity: 0, x: isEven ? 50 : -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className={`ml-12 md:ml-0 md:w-5/12 bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] hover:border-[#64ffda]/40 hover:shadow-xl hover:shadow-[#64ffda]/5 transition-all duration-300 ${
                    isEven ? 'md:mr-auto' : 'md:ml-auto'
                  }`}
                >
                  {/* Years Tag */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#0a192f] text-[#64ffda] border border-[#233554]">
                      <FiCalendar className="text-xs mr-1" />
                      {item.start_year} — {item.end_year || 'Present'}
                    </span>
                  </div>

                  {/* Degree & Field */}
                  <h3 className="text-xl sm:text-2xl font-bold text-[#e6f1ff] mt-2">
                    {item.degree}
                  </h3>
                  {item.field && (
                    <p className="text-sm font-medium text-[#4fc3f7] mt-0.5">{item.field}</p>
                  )}

                  {/* University */}
                  <p className="text-sm text-[#8892b0] flex items-center space-x-1.5 mt-2 font-mono">
                    <FiMapPin className="text-[#64ffda]" />
                    <span>{item.university}</span>
                  </p>

                  {/* Description */}
                  {item.description && (
                    <p className="text-sm text-[#ccd6f6] mt-4 leading-relaxed whitespace-pre-line">
                      {item.description}
                    </p>
                  )}

                  {/* Relevant Coursework */}
                  {courseworkTags.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-[#233554]">
                      <p className="text-xs font-mono uppercase tracking-wider text-[#64ffda] mb-2 flex items-center space-x-1.5">
                        <FiBook className="text-xs" />
                        <span>Key Coursework</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {courseworkTags.map((cw, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-0.5 rounded-md bg-[#0a192f] border border-[#233554] text-[11px] font-mono text-[#ccd6f6]"
                          >
                            {cw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Honors & Achievements */}
                  {item.achievements && (
                    <div className="mt-4 pt-3 border-t border-[#233554]/60">
                      <p className="text-xs font-mono uppercase tracking-wider text-[#4fc3f7] mb-1.5 flex items-center space-x-1.5">
                        <FiAward className="text-xs" />
                        <span>Honors &amp; Recognition</span>
                      </p>
                      <p className="text-xs text-[#8892b0] italic">{item.achievements}</p>
                    </div>
                  )}
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Education;
