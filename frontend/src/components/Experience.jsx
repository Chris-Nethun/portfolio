import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiBriefcase, FiCalendar, FiMapPin } from 'react-icons/fi';
import API from '../utils/api';

const fallbackExperience = [
  {
    id: 1,
    title: 'Mathematics Tutor',
    company: 'Easy English Academy',
    location: 'Sri Lanka',
    start_date: 'Mar 2025',
    end_date: 'Present',
    description:
      'Delivering structured mathematics instruction and problem-solving guidance, helping students build strong quantitative reasoning and analytical foundations.',
  },
  {
    id: 2,
    title: 'Stores and Admin Assistant',
    company: 'Iceman Distributors (Pvt) Ltd',
    location: 'Sri Lanka',
    start_date: 'Mar 2023',
    end_date: 'May 2024',
    description:
      'Managed inventory records, stock coordination, and day-to-day administrative operations to support smooth distribution workflows.',
  },
];

const Experience = () => {
  const [experienceList, setExperienceList] = useState(fallbackExperience);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/experience')
      .then((res) => {
        const raw = res.data?.data || res.data;
        if (Array.isArray(raw) && raw.length > 0) {
          setExperienceList(raw);
        }
      })
      .catch((err) => {
        console.error('Failed to load experience data:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="experience" className="py-24 px-6 sm:px-10 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex items-center space-x-4 mb-12"
      >
        <span className="font-mono text-sm sm:text-base text-[#64ffda]">04.</span>
        <h2 className="text-2xl sm:text-4xl font-bold text-[#e6f1ff]">Work Experience</h2>
        <div className="h-px bg-[#233554] flex-1 max-w-xs sm:max-w-md" />
      </motion.div>

      {/* Experience Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {experienceList.map((item, idx) => (
          <motion.div
            key={item.id || idx}
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ delay: idx * 0.12, duration: 0.5 }}
            className="group h-full"
          >
            <div className="h-full bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] group-hover:border-[#64ffda]/40 group-hover:shadow-xl group-hover:shadow-[#64ffda]/5 transition-[border-color,box-shadow] duration-300 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#64ffda]">
                    <FiBriefcase className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#0a192f] text-[#64ffda] border border-[#233554]">
                    <FiCalendar className="text-xs" />
                    <span>
                      {item.start_date} — {item.end_date || 'Present'}
                    </span>
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#e6f1ff]">{item.title}</h3>
                <p className="text-sm font-mono text-[#4fc3f7] mt-1">{item.company}</p>

                {item.location && (
                  <p className="text-xs font-mono text-[#8892b0] flex items-center space-x-1.5 mt-2">
                    <FiMapPin className="text-[#64ffda]" />
                    <span>{item.location}</span>
                  </p>
                )}

                {item.description && (
                  <p className="text-sm text-[#ccd6f6] mt-4 leading-relaxed whitespace-pre-line">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Experience;
