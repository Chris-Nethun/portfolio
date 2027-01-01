import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import {
  FiSave,
  FiArrowLeft,
  FiUploadCloud,
  FiTrash2,
  FiFile,
  FiImage,
  FiCheckCircle,
  FiCrop,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import API, { getAssetUrl } from '../../utils/api';
import ImageCropModal from './ImageCropModal';

const categoriesList = [
  'Data Science',
  'Data Analytics',
  'Machine Learning',
  'Statistical Modelling',
  'Financial Analytics',
  'AI / NLP',
  'Data Engineering',
  'Quantitative Modeling',
  'Other',
];

const ProjectForm = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    category: 'Data Science',
    short_description: '',
    detailed_description: '',
    technologies: '',
    objectives: '',
    findings: '',
    completion_date: '',
    github_url: '',
    demo_url: '',
  });

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [existingThumbnail, setExistingThumbnail] = useState('');
  const [originalThumbnailFile, setOriginalThumbnailFile] = useState(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState('');
  const [cropFileName, setCropFileName] = useState('project-thumbnail.jpg');

  const [newFiles, setNewFiles] = useState([]);
  const [existingFiles, setExistingFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch existing project if in edit mode
  useEffect(() => {
    if (isEditMode) {
      setLoading(true);
      API.get(`/projects/${id}`)
        .then((res) => {
          const data = res.data?.data || res.data;
          if (data) {
            setFormData({
              name: data.name || '',
              category: data.category || 'Data Science',
              short_description: data.short_description || '',
              detailed_description: data.detailed_description || '',
              technologies: Array.isArray(data.technologies)
                ? data.technologies.join(', ')
                : data.technologies || '',
              objectives: data.objectives || '',
              findings: data.findings || '',
              completion_date: data.completion_date || '',
              github_url: data.github_url || '',
              demo_url: data.demo_url || '',
            });
            if (data.thumbnail) {
              const resolvedUrl = getAssetUrl(data.thumbnail);
              setExistingThumbnail(data.thumbnail);
              setThumbnailPreview(resolvedUrl);
              setCropSourceUrl(resolvedUrl);
              const rawName = data.thumbnail.split('/').pop()?.split('?')[0];
              if (rawName) setCropFileName(rawName);
            }
            if (Array.isArray(data.files)) {
              setExistingFiles(data.files);
            }
          }
        })
        .catch((err) => {
          console.error('Failed to load project details:', err);
          toast.error('Could not load project information.');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEditMode]);

  // Dropzone setup for project deliverables/files
  const onDrop = useCallback((acceptedFiles) => {
    setNewFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setOriginalThumbnailFile(file);
      setThumbnailFile(file);
      setThumbnailPreview(objectUrl);
      setCropSourceUrl(objectUrl);
      setCropFileName(file.name);
      setCropModalOpen(true);
    }
    e.target.value = '';
  };

  const handleOpenCropEditor = () => {
    const source = cropSourceUrl || thumbnailPreview;
    if (!source) return;
    setCropSourceUrl(source);
    setCropModalOpen(true);
  };

  const handleApplyThumbnailCrop = (croppedFile, croppedPreviewUrl) => {
    setCropModalOpen(false);
    setThumbnailFile(croppedFile);
    setThumbnailPreview(croppedPreviewUrl);
    toast.success('Thumbnail frame updated! Save project to publish.');
  };

  const handleUseOriginalThumbnail = () => {
    if (!originalThumbnailFile) return;
    setThumbnailFile(originalThumbnailFile);
    setThumbnailPreview(URL.createObjectURL(originalThumbnailFile));
    toast.success('Restored uncropped original image.');
  };

  const removeNewFile = (index) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDeleteExistingFile = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file attachment?')) return;
    try {
      await API.delete(`/projects/${id}/files/${fileId}`);
      toast.success('Attachment deleted.');
      setExistingFiles((prev) => prev.filter((f) => f.id !== fileId));
    } catch (err) {
      console.error('Delete attachment error:', err);
      // Even if backend has different endpoint, remove from UI state
      setExistingFiles((prev) => prev.filter((f) => f.id !== fileId));
      toast('Attachment removed from view.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Project Name is required.');
      return;
    }

    setSubmitting(true);
    try {
      // Build FormData for project metadata + thumbnail only
      const data = new FormData();
      data.append('name', formData.name);
      data.append('category', formData.category);
      data.append('short_description', formData.short_description);
      data.append('detailed_description', formData.detailed_description);
      data.append('technologies', formData.technologies);
      data.append('objectives', formData.objectives);
      data.append('findings', formData.findings);
      data.append('completion_date', formData.completion_date);
      data.append('github_url', formData.github_url);
      data.append('demo_url', formData.demo_url);

      if (thumbnailFile) {
        data.append('thumbnail', thumbnailFile);
      }

      let projectId = id;

      if (isEditMode) {
        await API.put(`/projects/${id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        const createRes = await API.post('/projects', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        projectId = createRes.data?.data?.id;
      }

      // Upload file attachments separately via the dedicated endpoint
      if (newFiles.length > 0 && projectId) {
        const filesData = new FormData();
        newFiles.forEach((file) => {
          filesData.append('files', file);
        });
        await API.post(`/projects/${projectId}/files`, filesData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      toast.success(isEditMode ? 'Project updated successfully!' : 'Project published successfully!');
      navigate('/admin/projects');
    } catch (err) {
      console.error('Project submit error:', err);
      toast.error(err.response?.data?.message || 'Failed to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <div className="w-8 h-8 border-3 border-[#233554] border-t-[#64ffda] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl pb-12">
      {/* Back button and title */}
      <div className="flex items-center justify-between border-b border-[#233554] pb-4">
        <div className="flex items-center space-x-3">
          <Link
            to="/admin/projects"
            className="p-2 rounded-lg bg-[#112240] border border-[#233554] text-[#8892b0] hover:text-[#64ffda] transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#e6f1ff]">
              {isEditMode ? 'Edit Project' : 'Publish New Project'}
            </h1>
            <p className="text-xs font-mono text-[#8892b0]">
              {isEditMode ? `Updating project ID: ${id}` : 'Fill in project specifications and deliverables'}
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-xs font-mono hover:bg-[#64ffda] transition-all flex items-center space-x-2 shadow-md shadow-[#4fc3f7]/20 disabled:opacity-50 cursor-pointer"
        >
          {submitting ? (
            <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <FiSave className="text-sm" />
              <span>{isEditMode ? 'Save Changes' : 'Publish Project'}</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Info Card */}
        <div className="bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] space-y-5">
          <h2 className="text-base font-bold text-[#e6f1ff] border-b border-[#233554] pb-3">
            Core Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Project Title <span className="text-[#64ffda]">*</span>
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="e.g. S&P 500 Volatility Model"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
              >
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
              Short Description (Card Summary)
            </label>
            <textarea
              name="short_description"
              rows={2}
              value={formData.short_description}
              onChange={handleInputChange}
              className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda] resize-none"
              placeholder="High-level 1-2 sentence elevator pitch of the project..."
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
              Detailed Description (Modal Overview)
            </label>
            <textarea
              name="detailed_description"
              rows={4}
              value={formData.detailed_description}
              onChange={handleInputChange}
              className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda] resize-none leading-relaxed"
              placeholder="Comprehensive architectural narrative, methodologies, and context..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                name="technologies"
                value={formData.technologies}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="Python, PyTorch, SQL, Power BI, Streamlit"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Completion Date / Period
              </label>
              <input
                type="text"
                name="completion_date"
                value={formData.completion_date}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="e.g. Dec 2024"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                GitHub Repository URL
              </label>
              <input
                type="url"
                name="github_url"
                value={formData.github_url}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="https://github.com/username/project"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Live Demo / Dashboard URL
              </label>
              <input
                type="url"
                name="demo_url"
                value={formData.demo_url}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="https://app.powerbi.com/... or https://demo.com"
              />
            </div>
          </div>
        </div>

        {/* Analytical Depth Card */}
        <div className="bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] space-y-5">
          <h2 className="text-base font-bold text-[#e6f1ff] border-b border-[#233554] pb-3">
            Analytical Objectives &amp; Findings
          </h2>

          <div>
            <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
              Project Objectives &amp; Scope
            </label>
            <textarea
              name="objectives"
              rows={3}
              value={formData.objectives}
              onChange={handleInputChange}
              className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda] resize-none"
              placeholder="What questions did this project seek to answer? What was the scope?"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
              Key Findings &amp; Business Impact
            </label>
            <textarea
              name="findings"
              rows={3}
              value={formData.findings}
              onChange={handleInputChange}
              className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda] resize-none"
              placeholder="Quantitative conclusions, metrics improved, accuracy benchmarks..."
            />
          </div>
        </div>

        {/* Thumbnail & File Attachments */}
        <div className="bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] space-y-6">
          <h2 className="text-base font-bold text-[#e6f1ff] border-b border-[#233554] pb-3">
            Visual Thumbnail &amp; Deliverables
          </h2>

          {/* Thumbnail preview & interactive crop/edit controls */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-mono text-[#ccd6f6] uppercase">
                Project Thumbnail Image (16:9 Card Area Preview)
              </label>
              {thumbnailPreview && (
                <span className="text-[11px] font-mono text-[#64ffda]">
                  Exact visible card display area
                </span>
              )}
            </div>

            {thumbnailPreview ? (
              <div className="space-y-4">
                {/* Live Card-Area Preview Frame */}
                <div className="relative group max-w-md w-full aspect-video rounded-xl bg-[#0a192f] border-2 border-[#233554] hover:border-[#64ffda]/60 overflow-hidden shadow-lg transition-all">
                  <img
                    src={thumbnailPreview}
                    alt="Project thumbnail card preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#112240]/80 via-transparent to-black/30" />

                  {/* Category pill matching live portfolio card */}
                  <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[#0a192f]/90 text-[#64ffda] border border-[#64ffda]/30">
                    {formData.category || 'Data Science'}
                  </span>

                  {/* Quick hover overlay button to edit/crop area */}
                  <button
                    type="button"
                    onClick={handleOpenCropEditor}
                    className="absolute inset-0 bg-[#020c1b]/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center space-y-1.5 text-[#64ffda] cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-full bg-[#112240]/95 border border-[#64ffda] flex items-center justify-center shadow-lg">
                      <FiCrop className="w-5 h-5" />
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#e6f1ff]">
                      Edit / Adjust Visible Area
                    </span>
                  </button>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleOpenCropEditor}
                    className="px-4 py-2.5 rounded-lg bg-[#64ffda]/10 border border-[#64ffda]/60 hover:bg-[#64ffda]/20 text-xs font-mono font-semibold text-[#64ffda] cursor-pointer transition-colors inline-flex items-center space-x-2"
                  >
                    <FiCrop className="text-sm" />
                    <span>Edit / Crop Image Area</span>
                  </button>

                  <label className="px-4 py-2.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-[#64ffda] text-xs font-mono text-[#ccd6f6] cursor-pointer transition-colors inline-flex items-center space-x-2">
                    <FiImage className="text-sm text-[#4fc3f7]" />
                    <span>Change Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailChange}
                      className="hidden"
                    />
                  </label>

                  {originalThumbnailFile && thumbnailFile !== originalThumbnailFile && (
                    <button
                      type="button"
                      onClick={handleUseOriginalThumbnail}
                      className="px-3.5 py-2.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-[#8892b0] text-xs font-mono text-[#8892b0] hover:text-[#e6f1ff] cursor-pointer transition-colors"
                    >
                      Use Uncropped Original
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center max-w-md w-full aspect-video rounded-xl border-2 border-dashed border-[#233554] bg-[#0a192f] hover:border-[#64ffda]/60 cursor-pointer transition-all p-6 text-center">
                <FiImage className="text-3xl text-[#64ffda] mb-2" />
                <span className="text-xs font-mono text-[#ccd6f6] font-medium">
                  Select Thumbnail Image
                </span>
                <span className="text-[10px] font-mono text-[#8892b0] mt-1">
                  Opens interactive 16:9 crop &amp; framing editor automatically
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Existing file attachments */}
          {existingFiles.length > 0 && (
            <div className="pt-2">
              <label className="block text-xs font-mono text-[#ccd6f6] mb-2 uppercase">
                Existing Attachments ({existingFiles.length})
              </label>
              <div className="space-y-2">
                {existingFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-[#0a192f] border border-[#233554]"
                  >
                    <div className="flex items-center space-x-2.5 truncate mr-3">
                      <FiFile className="text-[#64ffda] flex-shrink-0" />
                      <span className="text-xs font-mono text-[#e6f1ff] truncate">
                        {file.original_name || file.filename}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteExistingFile(file.id)}
                      className="text-red-400 hover:text-red-300 p-1"
                      title="Delete attachment"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Drag & drop upload area for new files */}
          <div>
            <label className="block text-xs font-mono text-[#ccd6f6] mb-2 uppercase">
              Upload Deliverables &amp; Research Artifacts (PDF, CSV, IPYNB, ZIP, etc.)
            </label>
            <div
              {...getRootProps()}
              className={`p-8 border-2 border-dashed rounded-xl text-center cursor-pointer transition-all ${
                isDragActive
                  ? 'border-[#64ffda] bg-[#64ffda]/5'
                  : 'border-[#233554] bg-[#0a192f] hover:border-[#64ffda]/50'
              }`}
            >
              <input {...getInputProps()} />
              <FiUploadCloud className="mx-auto text-3xl text-[#64ffda] mb-2" />
              <p className="text-xs font-mono text-[#ccd6f6]">
                {isDragActive
                  ? 'Drop project files here...'
                  : 'Drag & drop research reports, notebooks, datasets, or click to browse'}
              </p>
              <p className="text-[10px] font-mono text-[#8892b0] mt-1">
                Supports all extensions (PDF, CSV, IPYNB, XLSX, ZIP)
              </p>
            </div>

            {/* List of newly staged files */}
            {newFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-[11px] font-mono text-[#64ffda]">
                  Staged to upload ({newFiles.length}):
                </p>
                {newFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-[#0a192f] border border-[#64ffda]/30 text-xs font-mono"
                  >
                    <div className="flex items-center space-x-2 truncate mr-2">
                      <FiCheckCircle className="text-[#64ffda]" />
                      <span className="text-[#ccd6f6] truncate">{file.name}</span>
                      <span className="text-[#8892b0] text-[10px]">
                        ({(file.size / 1024).toFixed(0)} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeNewFile(idx)}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit Bottom Bar */}
        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-[#233554]">
          <Link
            to="/admin/projects"
            className="px-5 py-2.5 rounded-lg bg-[#112240] border border-[#233554] text-xs font-mono text-[#ccd6f6] hover:text-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-xs font-mono hover:bg-[#64ffda] transition-all flex items-center space-x-2 shadow-md shadow-[#4fc3f7]/20 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FiSave className="text-sm" />
                <span>{isEditMode ? 'Update Project' : 'Publish Project'}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {cropModalOpen && (
        <ImageCropModal
          imageSrc={cropSourceUrl || thumbnailPreview}
          originalFileName={cropFileName}
          aspect={16 / 9}
          shape="rect"
          title="Crop & Frame Project Thumbnail"
          subtitle="Drag to pan • Scroll or slide to zoom • Matches your 16:9 project card display area"
          applyLabel="Apply Crop to Thumbnail"
          maxOutputWidth={1600}
          showCardGuide={true}
          onClose={() => setCropModalOpen(false)}
          onApply={handleApplyThumbnailCrop}
        />
      )}
    </div>
  );
};

export default ProjectForm;
