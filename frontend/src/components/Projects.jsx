import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiExternalLink, FiGithub, FiFolder, FiArrowRight } from 'react-icons/fi';
import API, { getAssetUrl } from '../utils/api';
import ProjectModal from './ProjectModal';

const fallbackProjects = [
  {
    id: 'proj-1',
    name: 'Loan Default Risk Prediction – Machine Learning Project',
    category: 'Machine Learning',
    short_description:
      'Built a Random Forest model to identify high-risk loan applicants using 45,000 records, achieving 0.856 ROC-AUC and improving default recall from 58% to 78% via threshold tuning.',
    detailed_description:
      'Built a Random Forest classification model to identify high-risk loan applicants using a dataset of 45,000 records.\n\nIn imbalanced credit risk problems, threshold optimization is significantly more meaningful than raw accuracy. By tuning classification decision thresholds, the model substantially increased detection of defaulting applicants while preserving strong discriminative power.',
    technologies: 'Python, Scikit-learn, Pandas, Matplotlib, Random Forest',
    objectives:
      'Identify high-risk loan applicants from 45,000 credit records and optimize decision thresholds to maximize default detection in an imbalanced lending dataset.',
    findings:
      '• ROC-AUC: 0.856\n• PR-AUC: 0.76\n• Improved default recall from 58% → 78% via threshold tuning\n• Key Insight: In imbalanced credit risk problems, threshold optimization is more meaningful than accuracy.',
    completion_date: '2026',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    github_url: '',
    demo_url: '',
    files: [],
  },
  {
    id: 'proj-2',
    name: 'Impact of Academic and Lifestyle Factors on Student Final Mathematics Grades',
    category: 'Statistical Modelling',
    short_description:
      'Empirical statistical modeling study (STAT 31631) on the UCI Student Performance dataset predicting final Mathematics grades and rigorously evaluating MLR assumptions.',
    detailed_description:
      'STAT 31631 - Statistical Modelling, Department of Statistics & Computer Science, University of Kelaniya (Academic Year 2023/2024).\n\nUsing the UCI Student Performance dataset (Cortez & Silva, 2008), Group 03 conducted an empirical study to predict final Mathematics grades (G3) using prior academic history (G1, G2, failures), demographic factors, family background, and lifestyle habits.',
    technologies: 'R, Statistical Modelling, Multiple Linear Regression, Box-Cox Transformation, Hypothesis Testing',
    objectives:
      'Predict final Mathematics grades (G3) across Forward, Backward, and Stepwise variable selection methods, and rigorously validate Multiple Linear Regression assumptions through diagnostic testing and data transformations.',
    findings:
      '• Prior academic performance (G1, G2) and past failures were consistently selected as the strongest predictors across Forward, Backward, and Stepwise selection.\n• High R-squared (0.8547 initial MLR; 0.8853 Box-Cox) did not guarantee a valid model: residual diagnostics revealed non-normality (Shapiro-Wilk p < 0.001), heteroscedasticity (Breusch-Pagan), and positive autocorrelation (Durbin-Watson).\n• Square-root, cube-root, logarithmic, and Box-Cox transformations failed to resolve all core MLR assumption violations simultaneously, confirming MLR is unsuitable for bounded grade distributions.\n• Recommendation: Prioritize diagnostic testing over R-squared and explore non-linear or Generalized Linear Models (GLMs).',
    completion_date: 'Jul 2026 - Aug 2026',
    thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    github_url: '',
    demo_url: '',
    files: [],
  },
  {
    id: 'proj-3',
    name: 'The Overall Impact of the Non-Academic Strike on Students in the Faculty of Science, University of Kelaniya',
    category: 'Data Analytics',
    short_description:
      'Stratified survey research across 1,884 Faculty of Science students (280 responses, 87.5% response rate) analyzed in IBM SPSS to evaluate academic continuity and student well-being.',
    detailed_description:
      'Conducted a comprehensive empirical study evaluating the academic, psychological, and recovery impacts of the non-academic strike on undergraduates in the Faculty of Science, University of Kelaniya.\n\nMethodology:\n• Survey Design & Validation: Developed a 33-question structured research instrument refined through pilot testing and reliability analysis (Cronbach’s Alpha).\n• Advanced Sampling: Employed stratified sampling with proportional allocation across a population of 1,884 students across Biological Science, Physical Science, MIT, and other degree programs.\n• Data Analysis: Utilized IBM SPSS Statistics to analyze 280 responses (87.5% response rate), focusing on demographic trends and Likert-scale sentiment analysis.',
    technologies: 'IBM SPSS Statistics, Survey Design, Stratified Sampling, Cronbach’s Alpha, Likert-Scale Analysis',
    objectives:
      'Design a validated survey instrument, execute proportional stratified sampling across 1,884 students, and provide a data-driven framework for student-centered university crisis management.',
    findings:
      '• Academic Continuity: While device access was strong (88%), only 24% of students could maintain concentration during online lectures.\n• Psychological Well-being: 65% of students felt disconnected from the university community, and over 50% faced academic uncertainty.\n• Recovery Challenges: Accelerated academic calendars increased stress for 64% of the student body.\n• Outcome: Provided an evidence-based framework for more student-centered university crisis management.',
    completion_date: 'Oct 2025 - Mar 2026',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    github_url: '',
    demo_url: '',
    files: [],
  },
];

const Projects = () => {
  const [projects, setProjects] = useState(fallbackProjects);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/projects')
      .then((res) => {
        const raw = res.data?.data || res.data;
        if (Array.isArray(raw) && raw.length > 0) {
          setProjects(raw);
        }
      })
      .catch((err) => {
        console.error('Failed to load projects from API, using fallback data:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  // Compute unique categories from projects list
  const categories = useMemo(() => {
    const set = new Set();
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [projects]);

  // Filter projects by category and search
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchCategory =
        selectedCategory === 'All' ||
        project.category?.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.toLowerCase();
      const matchSearch =
        !searchQuery ||
        project.name?.toLowerCase().includes(q) ||
        project.short_description?.toLowerCase().includes(q) ||
        (typeof project.technologies === 'string' && project.technologies.toLowerCase().includes(q));

      return matchCategory && matchSearch;
    });
  }, [projects, selectedCategory, searchQuery]);

  return (
    <section id="projects" className="py-24 px-6 sm:px-10 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex items-center space-x-4 mb-10"
      >
        <span className="font-mono text-sm sm:text-base text-[#64ffda]">03.</span>
        <h2 className="text-2xl sm:text-4xl font-bold text-[#e6f1ff]">Featured Projects</h2>
        <div className="h-px bg-[#233554] flex-1 max-w-xs sm:max-w-md" />
      </motion.div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#64ffda] text-[#020c1b] font-semibold shadow-md shadow-[#64ffda]/20'
                  : 'bg-[#112240] text-[#8892b0] hover:text-[#e6f1ff] hover:bg-[#233554] border border-[#233554]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder="Search projects or tech..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#112240] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] placeholder-[#8892b0]/60 focus:outline-none focus:border-[#64ffda] transition-colors"
          />
          <FiSearch className="absolute left-3 top-2.5 text-[#8892b0] text-sm" />
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 bg-[#112240]/50 rounded-xl border border-[#233554]">
          <FiFolder className="mx-auto text-4xl text-[#8892b0] mb-3 opacity-60" />
          <h3 className="text-lg font-semibold text-[#e6f1ff]">No projects match your query</h3>
          <p className="text-sm text-[#8892b0] mt-1">Try resetting the filter or search keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProjects.map((project, idx) => {
            const techTags = (
              typeof project.technologies === 'string'
                ? project.technologies.split(',')
                : Array.isArray(project.technologies)
                ? project.technologies
                : []
            )
              .map((t) => t.trim())
              .filter(Boolean)
              .slice(0, 4);

            const thumb = project.thumbnail
              ? getAssetUrl(project.thumbnail)
              : 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80';

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ delay: (idx % 3) * 0.1, duration: 0.5 }}
                className="group h-full"
              >
                <div className="h-full bg-[#112240] rounded-xl border border-[#233554] group-hover:border-[#64ffda]/40 group-hover:shadow-xl group-hover:shadow-[#64ffda]/5 flex flex-col justify-between overflow-hidden transition-[border-color,box-shadow] duration-300">
                  {/* Thumbnail Image Container */}
                  <div className="relative h-48 w-full bg-[#0a192f] overflow-hidden">
                    <img
                      src={thumb}
                      alt={project.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-[transform,opacity] duration-500 ease-out opacity-85 group-hover:opacity-100 will-change-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#112240] via-transparent to-black/30 pointer-events-none" />

                    {/* Category Pill Tag */}
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[#0a192f]/90 text-[#64ffda] border border-[#64ffda]/30">
                      {project.category || 'Data Science'}
                    </span>
                  </div>

                  {/* Content Section */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-[#e6f1ff] group-hover:text-[#64ffda] transition-colors duration-200 mb-2 line-clamp-1">
                        {project.name}
                      </h3>
                      <p className="text-sm text-[#8892b0] leading-relaxed line-clamp-3 mb-4">
                        {project.short_description || project.detailed_description}
                      </p>
                    </div>

                    <div>
                      {/* Tech Tags */}
                      {techTags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {techTags.map((tech, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded bg-[#0a192f] border border-[#233554] text-[11px] font-mono text-[#ccd6f6]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Action Bar */}
                      <div className="flex items-center justify-between pt-4 border-t border-[#233554]/70">
                        <button
                          onClick={() => setSelectedProject(project)}
                          className="text-xs font-mono text-[#64ffda] hover:text-[#e6f1ff] font-semibold flex items-center space-x-1 cursor-pointer transition-colors"
                        >
                          <span>View Project</span>
                          <FiArrowRight className="text-sm transform group-hover:translate-x-1 transition-transform duration-200" />
                        </button>

                        <div className="flex items-center space-x-3 text-[#8892b0]">
                          {project.github_url && (
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#64ffda] transition-colors"
                              aria-label="GitHub Repository"
                            >
                              <FiGithub className="w-4 h-4" />
                            </a>
                          )}
                          {project.demo_url && (
                            <a
                              href={project.demo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#64ffda] transition-colors"
                              aria-label="Live Demo"
                            >
                              <FiExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Project Detail Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </section>
  );
};

export default Projects;
