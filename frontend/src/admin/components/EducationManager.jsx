import React, { useState, useEffect } from 'react';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiBookOpen,
  FiCalendar,
  FiMapPin,
  FiSave,
  FiX,
  FiAlertTriangle,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const EducationManager = () => {
  const [educationList, setEducationList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form modal/drawer state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    degree: '',
    field: '',
    university: '',
    start_year: '',
    end_year: '',
    description: '',
    coursework: '',
    achievements: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const fetchEducation = async () => {
    setLoading(true);
    try {
      const res = await API.get('/education');
      const data = res.data?.data || res.data;
      if (Array.isArray(data)) {
        setEducationList(data);
      } else {
        setEducationList([]);
      }
    } catch (err) {
      console.error('Failed to load education entries:', err);
      toast.error('Could not load academic records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEducation();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      degree: '',
      field: '',
      university: '',
      start_year: '',
      end_year: '',
      description: '',
      coursework: '',
      achievements: '',
    });
    setShowForm(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      degree: item.degree || '',
      field: item.field || '',
      university: item.university || '',
      start_year: item.start_year || '',
      end_year: item.end_year || '',
      description: item.description || '',
      coursework: item.coursework || '',
      achievements: item.achievements || '',
    });
    setShowForm(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.degree.trim() || !formData.university.trim()) {
      toast.error('Degree and University are required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await API.put(`/education/${editingId}`, formData);
        toast.success('Academic entry updated!');
      } else {
        await API.post('/education', formData);
        toast.success('New academic milestone added!');
      }
      setShowForm(false);
      fetchEducation();
    } catch (err) {
      console.error('Save education failed:', err);
      toast.error(err.response?.data?.message || 'Failed to save academic entry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/education/${id}`);
      toast.success('Entry removed successfully.');
      setEducationList((prev) => prev.filter((item) => item.id !== id));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Delete education failed:', err);
      toast.error(err.response?.data?.message || 'Failed to remove entry.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#233554] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#e6f1ff]">Academic Education &amp; Timeline</h1>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Maintain degrees, universities, specialized coursework, and student honors.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-xs font-mono hover:bg-[#64ffda] transition-all flex items-center space-x-2 self-start sm:self-auto shadow-md shadow-[#4fc3f7]/20 cursor-pointer"
        >
          <FiPlus className="text-sm" />
          <span>Add Education</span>
        </button>
      </div>

      {/* Education List */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-3 border-[#233554] border-t-[#64ffda] rounded-full animate-spin" />
        </div>
      ) : educationList.length === 0 ? (
        <div className="bg-[#112240] p-12 text-center rounded-xl border border-[#233554]">
          <FiBookOpen className="mx-auto text-4xl text-[#8892b0] mb-3 opacity-50" />
          <h3 className="text-base font-bold text-[#e6f1ff]">No education milestones recorded</h3>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Add your degrees and university achievements to showcase your academic foundation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {educationList.map((item) => (
            <div
              key={item.id}
              className="bg-[#112240] p-6 rounded-xl border border-[#233554] flex flex-col sm:flex-row sm:items-start justify-between gap-4 shadow-lg hover:border-[#64ffda]/30 transition-all"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#64ffda]">
                    {item.start_year} — {item.end_year || 'Present'}
                  </span>
                  <span className="text-xs font-mono text-[#4fc3f7]">{item.university}</span>
                </div>

                <h3 className="text-lg font-bold text-[#e6f1ff]">{item.degree}</h3>
                {item.field && <p className="text-xs font-mono text-[#8892b0]">{item.field}</p>}

                {item.description && (
                  <p className="text-xs text-[#ccd6f6] leading-relaxed pt-1 whitespace-pre-line">
                    {item.description}
                  </p>
                )}

                {item.coursework && (
                  <p className="text-xs text-[#8892b0] pt-1">
                    <span className="text-[#64ffda] font-mono">Coursework: </span>
                    {item.coursework}
                  </p>
                )}

                {item.achievements && (
                  <p className="text-xs text-[#8892b0] pt-0.5">
                    <span className="text-[#4fc3f7] font-mono">Achievements: </span>
                    {item.achievements}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-2 self-end sm:self-start">
                <button
                  onClick={() => handleOpenEdit(item)}
                  className="p-2 rounded bg-[#0a192f] border border-[#233554] text-[#ccd6f6] hover:text-[#64ffda] hover:border-[#64ffda] transition-colors cursor-pointer"
                  title="Edit entry"
                >
                  <FiEdit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirmId(item.id)}
                  className="p-2 rounded bg-[#0a192f] border border-red-500/30 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                  title="Delete entry"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal Drawer */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020c1b]/80 backdrop-blur-sm">
          <div className="bg-[#112240] border border-[#233554] rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-[#233554] pb-3">
              <h3 className="font-bold text-lg text-[#e6f1ff]">
                {editingId ? 'Edit Academic Milestone' : 'Record New Academic Milestone'}
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-[#8892b0] hover:text-white"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                    Degree Name <span className="text-[#64ffda]">*</span>
                  </label>
                  <input
                    type="text"
                    name="degree"
                    required
                    value={formData.degree}
                    onChange={handleInputChange}
                    placeholder="BSc Financial Engineering"
                    className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                    Field of Study
                  </label>
                  <input
                    type="text"
                    name="field"
                    value={formData.field}
                    onChange={handleInputChange}
                    placeholder="Quantitative Finance"
                    className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                  University / College <span className="text-[#64ffda]">*</span>
                </label>
                <input
                  type="text"
                  name="university"
                  required
                  value={formData.university}
                  onChange={handleInputChange}
                  placeholder="University Name"
                  className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                    Start Year
                  </label>
                  <input
                    type="text"
                    name="start_year"
                    value={formData.start_year}
                    onChange={handleInputChange}
                    placeholder="2021"
                    className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                    End Year / Present
                  </label>
                  <input
                    type="text"
                    name="end_year"
                    value={formData.end_year}
                    onChange={handleInputChange}
                    placeholder="2025"
                    className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                  Description / Thesis Focus
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Summary of studies, research topics..."
                  className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                  Key Coursework (comma-separated)
                </label>
                <input
                  type="text"
                  name="coursework"
                  value={formData.coursework}
                  onChange={handleInputChange}
                  placeholder="Econometrics, Algorithms, Machine Learning"
                  className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                  Honors &amp; Extracurriculars
                </label>
                <input
                  type="text"
                  name="achievements"
                  value={formData.achievements}
                  onChange={handleInputChange}
                  placeholder="Dean's List, Club President, Hackathon Finalist"
                  className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-[#233554]">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded bg-[#64ffda] text-[#020c1b] text-xs font-mono font-bold hover:bg-[#4fc3f7] transition-all flex items-center space-x-1.5"
                >
                  <FiSave />
                  <span>{submitting ? 'Saving...' : 'Save Milestone'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020c1b]/80 backdrop-blur-sm">
          <div className="bg-[#112240] border border-red-500/40 rounded-xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-red-400">
              <FiAlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-bold text-base text-[#e6f1ff]">Delete Academic Entry</h3>
            </div>
            <p className="text-xs font-mono text-[#8892b0]">
              Are you sure you want to delete this education entry?
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 rounded bg-red-500 text-white text-xs font-mono font-bold hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EducationManager;
