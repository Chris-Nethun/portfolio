import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaLinkedin } from 'react-icons/fa';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiSearch,
  FiExternalLink,
  FiGithub,
  FiCalendar,
  FiFolder,
  FiAlertTriangle,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import API, { getAssetUrl } from '../../utils/api';

const ProjectManager = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await API.get('/projects');
      const data = res.data?.data || res.data;
      if (Array.isArray(data)) {
        setProjects(data);
      } else {
        setProjects([]);
      }
    } catch (err) {
      console.error('Failed to load projects list:', err);
      toast.error('Failed to retrieve project index.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await API.delete(`/projects/${id}`);
      toast.success('Project deleted successfully.');
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Delete project failed:', err);
      toast.error(err.response?.data?.message || 'Failed to remove project.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      (typeof p.technologies === 'string' && p.technologies.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#233554] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#e6f1ff]">Project Repositories</h1>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Publish, edit, and organize research papers, models, and analytical dashboards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Link
            to="/admin/linkedin"
            className="px-4 py-2.5 rounded-lg bg-[#112240] border border-[#64ffda]/50 text-[#64ffda] font-semibold text-xs font-mono hover:bg-[#64ffda]/10 transition-all flex items-center space-x-2"
          >
            <FaLinkedin className="text-sm" />
            <span>Import from LinkedIn</span>
          </Link>
          <Link
            to="/admin/projects/new"
            className="px-4 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-xs font-mono hover:bg-[#64ffda] transition-all flex items-center space-x-2 shadow-md shadow-[#4fc3f7]/20"
          >
            <FiPlus className="text-sm" />
            <span>Add New Project</span>
          </Link>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <input
            type="text"
            placeholder="Search by title, category, tech stack..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-[#112240] border border-[#233554] rounded-lg text-xs font-mono text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
          />
          <FiSearch className="absolute left-3 top-3 text-[#8892b0] text-xs" />
        </div>
        <span className="text-xs font-mono text-[#8892b0] hidden sm:block">
          {filteredProjects.length} {filteredProjects.length === 1 ? 'Project' : 'Projects'}
        </span>
      </div>

      {/* Project Table / List */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-3 border-[#233554] border-t-[#64ffda] rounded-full animate-spin" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-[#112240] p-12 text-center rounded-xl border border-[#233554]">
          <FiFolder className="mx-auto text-4xl text-[#8892b0] mb-3 opacity-50" />
          <h3 className="text-base font-bold text-[#e6f1ff]">No projects found</h3>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Get started by creating your first showcase project!
          </p>
          <Link
            to="/admin/projects/new"
            className="mt-4 inline-flex items-center space-x-2 px-4 py-2 bg-[#64ffda] text-[#020c1b] rounded text-xs font-mono font-bold hover:bg-[#4fc3f7]"
          >
            <FiPlus />
            <span>Create First Project</span>
          </Link>
        </div>
      ) : (
        <div className="bg-[#112240] rounded-xl border border-[#233554] overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#0a192f] text-[#8892b0] border-b border-[#233554] uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Project</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Completion</th>
                  <th className="px-6 py-3.5">Links</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#233554]/60">
                {filteredProjects.map((p) => {
                  const thumb = p.thumbnail
                    ? getAssetUrl(p.thumbnail)
                    : 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=150&q=80';

                  return (
                    <tr key={p.id} className="hover:bg-[#1d3557]/20 transition-colors">
                      {/* Project info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={thumb}
                            alt=""
                            className="w-12 h-10 object-cover rounded border border-[#233554] flex-shrink-0"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=150&q=80';
                            }}
                          />
                          <div className="max-w-xs truncate">
                            <span className="font-bold text-sm text-[#e6f1ff] block truncate">
                              {p.name}
                            </span>
                            <span className="text-[11px] text-[#8892b0] truncate block">
                              {p.short_description || p.detailed_description}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded bg-[#0a192f] border border-[#233554] text-[#64ffda] text-[11px]">
                          {p.category || 'General'}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-[#8892b0]">
                        {p.completion_date || 'N/A'}
                      </td>

                      {/* Links */}
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2 text-[#8892b0]">
                          {p.github_url && (
                            <a
                              href={p.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#64ffda]"
                              title="GitHub"
                            >
                              <FiGithub className="w-4 h-4" />
                            </a>
                          )}
                          {p.demo_url && (
                            <a
                              href={p.demo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#4fc3f7]"
                              title="Live Demo"
                            >
                              <FiExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => navigate(`/admin/projects/edit/${p.id}`)}
                            className="p-2 rounded bg-[#0a192f] border border-[#233554] hover:border-[#64ffda] text-[#ccd6f6] hover:text-[#64ffda] transition-colors cursor-pointer"
                            title="Edit Project"
                          >
                            <FiEdit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(p.id)}
                            className="p-2 rounded bg-[#0a192f] border border-red-500/30 hover:border-red-500 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                            title="Delete Project"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020c1b]/80 backdrop-blur-sm">
          <div className="bg-[#112240] border border-red-500/40 rounded-xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-red-400">
              <FiAlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-bold text-base text-[#e6f1ff]">Confirm Deletion</h3>
            </div>
            <p className="text-xs font-mono text-[#8892b0] leading-relaxed">
              Are you sure you want to permanently remove this project and its associated files? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                disabled={deleting}
                className="px-4 py-2 rounded bg-red-500/20 border border-red-500 text-xs font-mono text-red-300 hover:bg-red-500 hover:text-white transition-all cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectManager;
