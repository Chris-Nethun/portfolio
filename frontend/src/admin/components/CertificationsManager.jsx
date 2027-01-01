import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaLinkedin } from 'react-icons/fa';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiAward,
  FiExternalLink,
  FiSave,
  FiX,
  FiImage,
  FiFileText,
  FiAlertTriangle,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import API, { getAssetUrl } from '../../utils/api';

const CertificationsManager = () => {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form modal state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    issuer: '',
    date_obtained: '',
    description: '',
    credential_url: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [existingImagePath, setExistingImagePath] = useState('');
  const [existingDocPath, setExistingDocPath] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const fetchCertifications = async () => {
    setLoading(true);
    try {
      const res = await API.get('/certifications');
      const data = res.data?.data || res.data;
      if (Array.isArray(data)) {
        setCertifications(data);
      } else {
        setCertifications([]);
      }
    } catch (err) {
      console.error('Failed to load certifications:', err);
      toast.error('Could not load certifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertifications();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      issuer: '',
      date_obtained: '',
      description: '',
      credential_url: '',
    });
    setImageFile(null);
    setDocumentFile(null);
    setImagePreview('');
    setExistingImagePath('');
    setExistingDocPath('');
    setShowForm(true);
  };

  const handleOpenEdit = (cert) => {
    setEditingId(cert.id);
    setFormData({
      name: cert.name || '',
      issuer: cert.issuer || '',
      date_obtained: cert.date_obtained || '',
      description: cert.description || '',
      credential_url: cert.credential_url || '',
    });
    setImageFile(null);
    setDocumentFile(null);
    setExistingImagePath(cert.image_path || '');
    setExistingDocPath(cert.document_path || '');
    setImagePreview(cert.image_path ? getAssetUrl(cert.image_path) : '');
    setShowForm(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleDocumentChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDocumentFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.issuer.trim()) {
      toast.error('Certificate name and issuing authority are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('issuer', formData.issuer);
      payload.append('date_obtained', formData.date_obtained);
      payload.append('description', formData.description);
      payload.append('credential_url', formData.credential_url);

      if (imageFile) {
        payload.append('image', imageFile);
      }
      if (documentFile) {
        payload.append('document', documentFile);
      }

      if (editingId) {
        await API.put(`/certifications/${editingId}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Certificate updated!');
      } else {
        await API.post('/certifications', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Certificate added!');
      }

      setShowForm(false);
      fetchCertifications();
    } catch (err) {
      console.error('Save certificate error:', err);
      // Fallback JSON payload
      try {
        if (editingId) {
          await API.put(`/certifications/${editingId}`, formData);
        } else {
          await API.post('/certifications', formData);
        }
        toast.success('Certificate saved!');
        setShowForm(false);
        fetchCertifications();
      } catch (fallbackErr) {
        toast.error(err.response?.data?.message || 'Failed to save certificate.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/certifications/${id}`);
      toast.success('Certificate removed.');
      setCertifications((prev) => prev.filter((c) => c.id !== id));
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Delete certificate error:', err);
      toast.error(err.response?.data?.message || 'Failed to delete certificate.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#233554] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#e6f1ff]">Certifications &amp; Accreditations</h1>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Display verified credentials, industry awards, and specialized training programs.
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
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-xs font-mono hover:bg-[#64ffda] transition-all flex items-center space-x-2 shadow-md shadow-[#4fc3f7]/20 cursor-pointer"
          >
            <FiPlus className="text-sm" />
            <span>Add Credential</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-3 border-[#233554] border-t-[#64ffda] rounded-full animate-spin" />
        </div>
      ) : certifications.length === 0 ? (
        <div className="bg-[#112240] p-12 text-center rounded-xl border border-[#233554]">
          <FiAward className="mx-auto text-4xl text-[#8892b0] mb-3 opacity-50" />
          <h3 className="text-base font-bold text-[#e6f1ff]">No certifications recorded</h3>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Add your AWS, Microsoft, or specialized machine learning credentials.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certifications.map((cert) => (
            <div
              key={cert.id}
              className="bg-[#112240] p-6 rounded-xl border border-[#233554] flex flex-col justify-between shadow-lg hover:border-[#64ffda]/30 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#64ffda]">
                    <FiAward className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono text-[#8892b0]">
                    {cert.date_obtained || 'Recent'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#e6f1ff] mb-1 line-clamp-2">{cert.name}</h3>
                <p className="text-xs font-mono text-[#4fc3f7] mb-2">{cert.issuer}</p>
                {cert.description && (
                  <p className="text-xs text-[#8892b0] line-clamp-3 mb-4 leading-relaxed">
                    {cert.description}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-[#233554] flex items-center justify-between">
                {cert.credential_url ? (
                  <a
                    href={cert.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-[#64ffda] hover:underline flex items-center space-x-1"
                  >
                    <span>Verify</span>
                    <FiExternalLink className="text-[10px]" />
                  </a>
                ) : (
                  <span className="text-[10px] font-mono text-[#8892b0]">Archived Record</span>
                )}

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenEdit(cert)}
                    className="p-1.5 rounded bg-[#0a192f] border border-[#233554] text-[#ccd6f6] hover:text-[#64ffda]"
                    title="Edit credential"
                  >
                    <FiEdit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(cert.id)}
                    className="p-1.5 rounded bg-[#0a192f] border border-red-500/30 text-red-400 hover:text-red-300"
                    title="Delete credential"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Drawer */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020c1b]/80 backdrop-blur-sm">
          <div className="bg-[#112240] border border-[#233554] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-[#233554] pb-3">
              <h3 className="font-bold text-lg text-[#e6f1ff]">
                {editingId ? 'Edit Credential' : 'Add Credential'}
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-[#8892b0] hover:text-white"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                  Certificate Name <span className="text-[#64ffda]">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. AWS Certified Data Analytics"
                  className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                    Issuer <span className="text-[#64ffda]">*</span>
                  </label>
                  <input
                    type="text"
                    name="issuer"
                    required
                    value={formData.issuer}
                    onChange={handleInputChange}
                    placeholder="Amazon Web Services"
                    className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                    Date Obtained
                  </label>
                  <input
                    type="text"
                    name="date_obtained"
                    value={formData.date_obtained}
                    onChange={handleInputChange}
                    placeholder="2024"
                    className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                  Credential Verification URL
                </label>
                <input
                  type="url"
                  name="credential_url"
                  value={formData.credential_url}
                  onChange={handleInputChange}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Core competencies validated by this credential..."
                  className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda] resize-none"
                />
              </div>

              {/* Optional badge image */}
              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1 uppercase">
                  Badge Image (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full text-xs font-mono text-[#8892b0] file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-[#0a192f] file:text-[#64ffda] file:border file:border-[#233554] file:cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-[#233554]">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded bg-[#64ffda] text-[#020c1b] text-xs font-mono font-bold hover:bg-[#4fc3f7] transition-all flex items-center space-x-1.5"
                >
                  <FiSave />
                  <span>{submitting ? 'Saving...' : 'Save Credential'}</span>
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
              <h3 className="font-bold text-base text-[#e6f1ff]">Delete Credential</h3>
            </div>
            <p className="text-xs font-mono text-[#8892b0]">
              Are you sure you want to delete this certification?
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

export default CertificationsManager;
