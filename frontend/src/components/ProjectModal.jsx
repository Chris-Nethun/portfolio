import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiX,
  FiGithub,
  FiExternalLink,
  FiCalendar,
  FiTag,
  FiFileText,
  FiDownload,
  FiCheckCircle,
  FiTarget,
} from 'react-icons/fi';
import { FaFileCode, FaFileCsv, FaFilePdf, FaFileArchive, FaFile } from 'react-icons/fa';
import { getAssetUrl } from '../utils/api';

const getFileIcon = (fileType = '', filename = '') => {
  const ext = filename.split('.').pop().toLowerCase();
  if (ext === 'pdf' || fileType.includes('pdf')) return <FaFilePdf className="text-red-400 w-5 h-5" />;
  if (['csv', 'xlsx', 'xls'].includes(ext) || fileType.includes('sheet') || fileType.includes('csv')) {
    return <FaFileCsv className="text-green-400 w-5 h-5" />;
  }
  if (['py', 'ipynb', 'js', 'json', 'r'].includes(ext)) return <FaFileCode className="text-yellow-400 w-5 h-5" />;
  if (['zip', 'rar', 'tar', 'gz'].includes(ext)) return <FaFileArchive className="text-purple-400 w-5 h-5" />;
  return <FaFile className="text-[#64ffda] w-5 h-5" />;
};

const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const ProjectModal = ({ project, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!project) return null;

  const techList = Array.isArray(project.technologies)
    ? project.technologies
    : typeof project.technologies === 'string'
    ? project.technologies.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  const thumbnailSrc = project.thumbnail
    ? getAssetUrl(project.thumbnail)
    : 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#020c1b]/80 backdrop-blur-md cursor-pointer"
        />

        {/* Modal Dialog Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-4xl max-h-[90vh] bg-[#112240] border border-[#233554] rounded-2xl shadow-2xl overflow-y-auto z-10 flex flex-col"
        >
          {/* Header image banner */}
          <div className="relative h-60 sm:h-72 w-full bg-[#0a192f] overflow-hidden">
            <img
              src={thumbnailSrc}
              alt={project.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80';
              }}
              className="w-full h-full object-cover opacity-85 hover:opacity-100 transition-opacity"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#112240] via-transparent to-black/60" />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2.5 rounded-full bg-[#0a192f]/80 text-[#ccd6f6] hover:text-[#64ffda] hover:bg-[#0a192f] border border-[#233554] transition-all cursor-pointer"
              aria-label="Close Modal"
            >
              <FiX className="w-5 h-5" />
            </button>

            {/* Category badge over banner */}
            <div className="absolute bottom-4 left-6">
              <span className="px-3.5 py-1 rounded-full text-xs font-mono font-medium bg-[#64ffda]/20 text-[#64ffda] border border-[#64ffda]/30 backdrop-blur-sm">
                {project.category || 'Data Science'}
              </span>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8 space-y-6 flex-1">
            {/* Title and Action Links */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#233554] pb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#e6f1ff]">{project.name}</h2>
                {project.completion_date && (
                  <p className="flex items-center space-x-1.5 font-mono text-xs text-[#8892b0] mt-1.5">
                    <FiCalendar className="text-[#64ffda]" />
                    <span>Completed: {project.completion_date}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-3">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-[#0a192f] border border-[#233554] text-[#ccd6f6] hover:text-[#64ffda] hover:border-[#64ffda] text-xs font-mono flex items-center space-x-2 transition-all"
                  >
                    <FiGithub className="w-4 h-4" />
                    <span>Source Code</span>
                  </a>
                )}
                {project.demo_url && (
                  <a
                    href={project.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold hover:bg-[#64ffda] text-xs font-mono flex items-center space-x-2 transition-all"
                  >
                    <FiExternalLink className="w-4 h-4" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>

            {/* Detailed Description */}
            <div>
              <h3 className="text-sm font-mono uppercase tracking-wider text-[#64ffda] mb-2">Overview</h3>
              <p className="text-[#ccd6f6] text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {project.detailed_description || project.short_description || 'No detailed description available.'}
              </p>
            </div>

            {/* Objectives */}
            {project.objectives && (
              <div className="bg-[#0a192f] p-5 rounded-xl border border-[#233554]">
                <h3 className="text-sm font-mono uppercase tracking-wider text-[#64ffda] mb-3 flex items-center space-x-2">
                  <FiTarget className="w-4 h-4" />
                  <span>Key Objectives &amp; Scope</span>
                </h3>
                <p className="text-[#8892b0] text-sm leading-relaxed whitespace-pre-line">
                  {project.objectives}
                </p>
              </div>
            )}

            {/* Findings & Analytical Results */}
            {project.findings && (
              <div className="bg-[#0a192f] p-5 rounded-xl border border-[#233554]">
                <h3 className="text-sm font-mono uppercase tracking-wider text-[#4fc3f7] mb-3 flex items-center space-x-2">
                  <FiCheckCircle className="w-4 h-4" />
                  <span>Key Findings &amp; Business Impact</span>
                </h3>
                <p className="text-[#8892b0] text-sm leading-relaxed whitespace-pre-line">
                  {project.findings}
                </p>
              </div>
            )}

            {/* Technologies */}
            {techList.length > 0 && (
              <div>
                <h3 className="text-sm font-mono uppercase tracking-wider text-[#64ffda] mb-3 flex items-center space-x-2">
                  <FiTag className="w-4 h-4" />
                  <span>Technologies &amp; Libraries Used</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {techList.map((tech, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-md bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Downloadable Artifacts & Project Files */}
            {project.files && project.files.length > 0 && (
              <div className="pt-2">
                <h3 className="text-sm font-mono uppercase tracking-wider text-[#64ffda] mb-3 flex items-center space-x-2">
                  <FiFileText className="w-4 h-4" />
                  <span>Project Deliverables &amp; Datasets ({project.files.length})</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.files.map((file) => (
                    <a
                      key={file.id || file.filename}
                      href={getAssetUrl(file.filename || file.path)}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-[#64ffda] group transition-all"
                    >
                      <div className="flex items-center space-x-3 overflow-hidden">
                        {getFileIcon(file.file_type, file.original_name || file.filename)}
                        <div className="truncate">
                          <p className="text-xs font-medium text-[#ccd6f6] truncate group-hover:text-[#64ffda]">
                            {file.original_name || file.filename.split('/').pop()}
                          </p>
                          {file.file_size && (
                            <p className="text-[10px] font-mono text-[#8892b0]">
                              {formatFileSize(file.file_size)}
                            </p>
                          )}
                        </div>
                      </div>
                      <FiDownload className="text-[#8892b0] group-hover:text-[#64ffda] ml-2 flex-shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:p-6 bg-[#0a192f]/60 border-t border-[#233554] flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-[#233554] text-[#ccd6f6] hover:bg-[#64ffda] hover:text-[#020c1b] text-xs font-mono font-medium transition-all cursor-pointer"
            >
              Close Window
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProjectModal;
