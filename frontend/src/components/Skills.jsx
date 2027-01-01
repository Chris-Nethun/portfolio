import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCode, FiBarChart2, FiCpu, FiTerminal, FiGlobe } from 'react-icons/fi';
import API from '../utils/api';
import { getSkillIcon } from '../utils/skillIcons';

const defaultCategories = [
  {
    id: 1,
    name: 'Programming Languages',
    skills: [
      { id: 1, name: 'Python', proficiency: 92 },
      { id: 2, name: 'R', proficiency: 86 },
      { id: 3, name: 'Java', proficiency: 80 },
      { id: 4, name: 'C#', proficiency: 75 },
      { id: 5, name: 'SQL', proficiency: 88 },
    ],
  },
  {
    id: 2,
    name: 'Data Analytics & Visualization',
    skills: [
      { id: 6, name: 'Power BI', proficiency: 88 },
      { id: 7, name: 'Tableau', proficiency: 82 },
      { id: 8, name: 'Advanced Excel & VBA', proficiency: 92 },
      { id: 9, name: 'EDA & Hypothesis Testing', proficiency: 85 },
    ],
  },
  {
    id: 3,
    name: 'Data Science & Machine Learning',
    skills: [
      { id: 10, name: 'Pandas & NumPy', proficiency: 94 },
      { id: 11, name: 'Scikit-learn', proficiency: 88 },
      { id: 12, name: 'Time Series & Forecasting', proficiency: 84 },
      { id: 13, name: 'Statistical & Regression Analysis', proficiency: 86 },
    ],
  },
  {
    id: 4,
    name: 'Full-Stack Web Development',
    skills: [
      { id: 18, name: 'HTML5', proficiency: 90 },
      { id: 19, name: 'CSS3', proficiency: 88 },
      { id: 20, name: 'JavaScript', proficiency: 88 },
      { id: 21, name: 'TypeScript', proficiency: 82 },
      { id: 22, name: 'React', proficiency: 86 },
      { id: 23, name: 'Tailwind CSS', proficiency: 88 },
      { id: 24, name: 'Node.js', proficiency: 84 },
      { id: 25, name: 'Express.js', proficiency: 84 },
      { id: 26, name: 'Vite', proficiency: 82 },
      { id: 27, name: 'SQLite', proficiency: 85 },
      { id: 28, name: 'REST APIs', proficiency: 85 },
    ],
  },
  {
    id: 5,
    name: 'Development Tools',
    skills: [
      { id: 14, name: 'Git/GitHub', proficiency: 88 },
      { id: 15, name: 'Jupyter Notebook', proficiency: 92 },
      { id: 16, name: 'VS Code', proficiency: 90 },
      { id: 17, name: 'RStudio', proficiency: 95 },
    ],
  },
];

const getCategoryIcon = (index, name = '') => {
  const lower = name.toLowerCase();
  if (lower.includes('web') || lower.includes('full-stack') || lower.includes('fullstack')) {
    return <FiGlobe className="w-5 h-5 text-[#64ffda]" />;
  }
  const icons = [
    <FiCode className="w-5 h-5 text-[#64ffda]" />,
    <FiBarChart2 className="w-5 h-5 text-[#4fc3f7]" />,
    <FiCpu className="w-5 h-5 text-[#64ffda]" />,
    <FiGlobe className="w-5 h-5 text-[#4fc3f7]" />,
    <FiTerminal className="w-5 h-5 text-[#4fc3f7]" />,
  ];
  return icons[index % icons.length];
};

const Skills = () => {
  const [categories, setCategories] = useState(defaultCategories);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/skills')
      .then((res) => {
        const raw = res.data?.data || res.data;
        if (Array.isArray(raw) && raw.length > 0) {
          // Check if data is categories with skills or flat skills
          if (raw[0].skills) {
            setCategories(raw);
          } else if (raw[0].category_id || raw[0].category_name) {
            // Group flat list
            const grouped = {};
            raw.forEach((s) => {
              const catName = s.category_name || `Category ${s.category_id}`;
              if (!grouped[catName]) {
                grouped[catName] = { id: s.category_id || catName, name: catName, skills: [] };
              }
              grouped[catName].skills.push(s);
            });
            setCategories(Object.values(grouped));
          } else {
            setCategories(raw);
          }
        }
      })
      .catch((err) => {
        console.error('Failed to load skills:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="skills" className="py-24 px-6 sm:px-10 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex items-center space-x-4 mb-12"
      >
        <span className="font-mono text-sm sm:text-base text-[#64ffda]">02.</span>
        <h2 className="text-2xl sm:text-4xl font-bold text-[#e6f1ff]">Technical Skills</h2>
        <div className="h-px bg-[#233554] flex-1 max-w-xs sm:max-w-md" />
      </motion.div>

      {/* Grid of Skill Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {categories.map((cat, catIdx) => {
          const skillsList = cat.skills || [];
          const isLastOdd = categories.length % 2 === 1 && catIdx === categories.length - 1;
          return (
            <motion.div
              key={cat.id || cat.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: catIdx * 0.1, duration: 0.5 }}
              className={`h-full ${isLastOdd ? 'md:col-span-2' : ''}`}
            >
              <div className="h-full bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] hover:border-[#64ffda]/40 hover:shadow-xl hover:shadow-[#64ffda]/5 transition-[border-color,box-shadow] duration-300 flex flex-col">
                {/* Category Header */}
                <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-[#233554]">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center flex-shrink-0">
                      {getCategoryIcon(catIdx, cat.name)}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#e6f1ff]">{cat.name}</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#0a192f] border border-[#233554] font-mono text-[11px] text-[#8892b0] flex-shrink-0">
                    {skillsList.length}
                  </span>
                </div>

                {/* Clean Skill Badges (Icons + Names, no progress bars) */}
                <div className="flex flex-wrap gap-3">
                  {skillsList.map((skill) => {
                    const icon = getSkillIcon(skill.name);
                    return (
                      <div
                        key={skill.id || skill.name}
                        className="group/chip inline-flex items-center gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#0a192f]/90 border border-[#233554] hover:border-[#64ffda]/50 hover:bg-[#0d213d] transition-[border-color,background-color] duration-200 ease-out"
                      >
                        {icon ? (
                          icon
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#64ffda]/70 group-hover/chip:bg-[#64ffda] flex-shrink-0 transition-colors" />
                        )}
                        <span className="font-mono text-xs sm:text-sm text-[#ccd6f6] group-hover/chip:text-[#e6f1ff] font-medium transition-colors">
                          {skill.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default Skills;
