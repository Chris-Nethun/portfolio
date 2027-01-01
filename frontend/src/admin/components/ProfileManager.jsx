import React, { useState, useEffect } from 'react';
import {
  FiSave,
  FiUploadCloud,
  FiDownload,
  FiFileText,
  FiImage,
  FiUser,
  FiShare2,
  FiMessageSquare,
  FiLock,
  FiCrop,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import API, { getAssetUrl } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import ImageCropModal from './ImageCropModal';

const ProfileManager = () => {
  const { user, updateSession } = useAuth();
  const [profile, setProfile] = useState({
    name: '',
    title: '',
    about: '',
    hero_intro: '',
    contact_message: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    profile_image: '',
    cv_path: '',
  });

  const [loading, setLoading] = useState(true);
  const [savingBio, setSavingBio] = useState(false);
  const [savingSocials, setSavingSocials] = useState(false);

  // Profile image upload & crop state
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState('');
  const [cropFileName, setCropFileName] = useState('profile.jpg');

  // CV upload state
  const [selectedCvFile, setSelectedCvFile] = useState(null);
  const [uploadingCv, setUploadingCv] = useState(false);

  // Admin credentials state
  const [credForm, setCredForm] = useState({
    newEmail: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingCreds, setSavingCreds] = useState(false);

  useEffect(() => {
    if (user?.email) {
      setCredForm((prev) => ({ ...prev, newEmail: prev.newEmail || user.email }));
    }
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await API.get('/profile');
      const data = res.data?.data || res.data;
      if (data) {
        setProfile({
          name: data.name || '',
          title: data.title || '',
          about: data.about || '',
          hero_intro: data.hero_intro || '',
          contact_message: data.contact_message || '',
          email: data.email || '',
          phone: data.phone || '',
          location: data.location || '',
          linkedin: data.linkedin || '',
          github: data.github || '',
          profile_image: data.profile_image || '',
          cv_path: data.cv_path || '',
        });
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
      toast.error('Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  // Save General Bio Information
  const handleSaveBio = async (e) => {
    e.preventDefault();
    setSavingBio(true);
    try {
      await API.put('/profile', {
        name: profile.name,
        title: profile.title,
        about: profile.about,
        hero_intro: profile.hero_intro,
        contact_message: profile.contact_message,
      });
      toast.success('Bio and intro information updated!');
    } catch (err) {
      console.error('Error saving bio:', err);
      toast.error(err.response?.data?.message || 'Failed to update bio details.');
    } finally {
      setSavingBio(false);
    }
  };

  // Save Socials & Contact
  const handleSaveSocials = async (e) => {
    e.preventDefault();
    setSavingSocials(true);
    try {
      await API.put('/profile', {
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        linkedin: profile.linkedin,
        github: profile.github,
      });
      toast.success('Social links and contact coordinates updated!');
    } catch (err) {
      console.error('Error saving socials:', err);
      toast.error(err.response?.data?.message || 'Failed to update social channels.');
    } finally {
      setSavingSocials(false);
    }
  };

  // Save Admin Credentials
  const handleSaveCredentials = async (e) => {
    e.preventDefault();
    if (!credForm.currentPassword) {
      toast.error('Please enter your current password.');
      return;
    }
    if (credForm.newPassword && credForm.newPassword !== credForm.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    if (credForm.newPassword && credForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }

    setSavingCreds(true);
    try {
      const res = await API.put('/auth/credentials', {
        currentPassword: credForm.currentPassword,
        newEmail: credForm.newEmail.trim() || undefined,
        newPassword: credForm.newPassword || undefined,
      });
      if (res.data?.token) {
        updateSession(res.data.token, res.data.admin);
      }
      toast.success('Admin login credentials updated!');
      setCredForm((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (err) {
      console.error('Error updating credentials:', err);
      toast.error(err.response?.data?.message || 'Failed to update admin credentials.');
    } finally {
      setSavingCreds(false);
    }
  };

  // Handle Image Selection -> open high-res crop modal
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setSelectedImageFile(file);
      setCropSourceUrl(objectUrl);
      setCropFileName(file.name);
      setCropModalOpen(true);
    }
    e.target.value = '';
  };

  // Crop currently saved photo
  const handleCropCurrentPhoto = () => {
    const activeSrc =
      imagePreview ||
      (profile.profile_image ? getAssetUrl(profile.profile_image) : '/uploads/profiles/profile.jpg');
    setCropSourceUrl(activeSrc);
    setCropFileName('profile-photo.jpg');
    setCropModalOpen(true);
  };

  // Upload Profile Image (supports passing a freshly cropped file directly)
  const handleUploadImage = async (fileOverride = null) => {
    const fileToUpload = fileOverride instanceof File ? fileOverride : selectedImageFile;
    if (!fileToUpload) {
      toast.error('Please choose an image file to upload.');
      return;
    }
    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', fileToUpload);

    try {
      const res = await API.post('/profile/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('HD profile photograph saved successfully!');
      if (res.data?.profile_image) {
        setProfile((prev) => ({ ...prev, profile_image: res.data.profile_image }));
        setImagePreview('');
      } else {
        fetchProfile();
      }
      setSelectedImageFile(null);
    } catch (err) {
      console.error('Image upload failed:', err);
      toast.error(err.response?.data?.message || 'Failed to upload photo.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleApplyCrop = async (croppedFile, croppedPreviewUrl) => {
    setCropModalOpen(false);
    setSelectedImageFile(croppedFile);
    setImagePreview(croppedPreviewUrl);
    await handleUploadImage(croppedFile);
  };

  // Handle CV Selection
  const handleCvFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedCvFile(file);
    }
  };

  // Upload CV Document
  const handleUploadCv = async () => {
    if (!selectedCvFile) {
      toast.error('Please select a CV/Resume document first.');
      return;
    }
    setUploadingCv(true);
    const formData = new FormData();
    formData.append('cv', selectedCvFile);

    try {
      const res = await API.post('/profile/cv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Curriculum Vitae updated successfully!');
      if (res.data?.cv_path) {
        setProfile((prev) => ({ ...prev, cv_path: res.data.cv_path }));
      } else {
        fetchProfile();
      }
      setSelectedCvFile(null);
    } catch (err) {
      console.error('CV upload failed:', err);
      toast.error(err.response?.data?.message || 'Failed to upload CV.');
    } finally {
      setUploadingCv(false);
    }
  };

  const currentImgSrc = imagePreview || (profile.profile_image ? getAssetUrl(profile.profile_image) : '/uploads/profiles/profile.jpg');

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Title */}
      <div className="border-b border-[#233554] pb-4">
        <h1 className="text-2xl font-bold text-[#e6f1ff]">Profile &amp; Biography Management</h1>
        <p className="text-xs font-mono text-[#8892b0] mt-1">
          Control your primary identification, elevator pitches, contact coordinates, and documents.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Media & Documents */}
        <div className="lg:col-span-5 space-y-6">
          {/* Profile Photo Section */}
          <div className="bg-[#112240] p-6 rounded-xl border border-[#233554] space-y-4">
            <h2 className="text-base font-bold text-[#e6f1ff] flex items-center space-x-2">
              <FiImage className="text-[#64ffda]" />
              <span>Profile Photo</span>
            </h2>

            <div className="flex flex-col items-center">
              <div className="w-36 h-36 rounded-full p-1 bg-[#0a192f] border-2 border-[#64ffda] overflow-hidden shadow-lg mb-4">
                <img
                  src={currentImgSrc}
                  alt="Profile Preview"
                  className="w-full h-full object-cover rounded-full"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
                  }}
                />
              </div>

              <div className="w-full grid grid-cols-2 gap-2.5">
                <label className="text-center px-3 py-2.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-[#64ffda] text-xs font-mono text-[#ccd6f6] cursor-pointer transition-colors block">
                  <span>Select New Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleCropCurrentPhoto}
                  className="px-3 py-2.5 rounded-lg bg-[#0a192f] border border-[#64ffda]/40 hover:border-[#64ffda] text-xs font-mono text-[#64ffda] cursor-pointer transition-colors flex items-center justify-center space-x-1.5"
                >
                  <FiCrop className="w-3.5 h-3.5" />
                  <span>Crop Photo</span>
                </button>
              </div>

              {uploadingImage && (
                <p className="text-[11px] font-mono text-[#64ffda] mt-3">
                  Saving high-resolution photo...
                </p>
              )}

              {selectedImageFile && !uploadingImage && (
                <div className="w-full mt-3 space-y-2">
                  <p className="text-[11px] font-mono text-[#64ffda] truncate">
                    Selected: {selectedImageFile.name}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCropModalOpen(true)}
                      className="py-2 bg-[#0a192f] border border-[#64ffda] text-[#64ffda] font-bold text-xs font-mono rounded hover:bg-[#64ffda]/10 transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                    >
                      <FiCrop className="text-xs" />
                      <span>Re-Crop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUploadImage()}
                      disabled={uploadingImage}
                      className="py-2 bg-[#64ffda] text-[#020c1b] font-bold text-xs font-mono rounded hover:bg-[#4fc3f7] transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                    >
                      <FiUploadCloud className="text-sm" />
                      <span>Upload Original</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* CV / Resume Section */}
          <div className="bg-[#112240] p-6 rounded-xl border border-[#233554] space-y-4">
            <h2 className="text-base font-bold text-[#e6f1ff] flex items-center space-x-2">
              <FiFileText className="text-[#4fc3f7]" />
              <span>Curriculum Vitae (CV)</span>
            </h2>

            <div className="p-3.5 rounded-lg bg-[#0a192f] border border-[#233554] text-xs font-mono">
              <p className="text-[#8892b0]">Current Document:</p>
              <p className="text-[#e6f1ff] truncate mt-1">
                {profile.cv_path ? profile.cv_path.split('/').pop() : 'No CV uploaded yet'}
              </p>
              {profile.cv_path && (
                <a
                  href={getAssetUrl(profile.cv_path)}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 text-[#64ffda] hover:underline mt-2"
                >
                  <FiDownload className="text-xs" />
                  <span>Download Active CV</span>
                </a>
              )}
            </div>

            <label className="w-full text-center px-4 py-2.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-[#4fc3f7] text-xs font-mono text-[#ccd6f6] cursor-pointer transition-colors block">
              <span>Select PDF / DOCX Resume</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleCvFileChange}
                className="hidden"
              />
            </label>

            {selectedCvFile && (
              <div className="mt-2">
                <p className="text-[11px] font-mono text-[#4fc3f7] truncate mb-2">
                  Selected: {selectedCvFile.name}
                </p>
                <button
                  onClick={handleUploadCv}
                  disabled={uploadingCv}
                  className="w-full py-2 bg-[#4fc3f7] text-[#020c1b] font-bold text-xs font-mono rounded hover:bg-[#64ffda] transition-all cursor-pointer flex items-center justify-center space-x-2"
                >
                  {uploadingCv ? (
                    <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <FiUploadCloud className="text-sm" />
                      <span>Upload Document</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Bio and Socials Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* General Information Form */}
          <form onSubmit={handleSaveBio} className="bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] space-y-5">
            <h2 className="text-base font-bold text-[#e6f1ff] flex items-center space-x-2">
              <FiUser className="text-[#64ffda]" />
              <span>Bio &amp; Headlines</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                  Professional Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={profile.title}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                  placeholder="Data Science Enthusiast"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Hero Section Intro Subtitle
              </label>
              <textarea
                name="hero_intro"
                rows={2}
                value={profile.hero_intro}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda] resize-none"
                placeholder="Short punchy introduction displayed on the hero banner..."
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                About Me Section Narrative
              </label>
              <textarea
                name="about"
                rows={4}
                value={profile.about}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda] resize-none leading-relaxed"
                placeholder="In-depth background story, academic focus, interests..."
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Contact Section Invite Note
              </label>
              <textarea
                name="contact_message"
                rows={2}
                value={profile.contact_message}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda] resize-none"
                placeholder="Text inviting collaborators to message you..."
              />
            </div>

            <button
              type="submit"
              disabled={savingBio}
              className="px-6 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-mono text-xs font-bold hover:bg-[#64ffda] transition-all flex items-center space-x-2 cursor-pointer shadow-md shadow-[#4fc3f7]/20"
            >
              {savingBio ? (
                <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FiSave className="text-sm" />
                  <span>Save Bio Information</span>
                </>
              )}
            </button>
          </form>

          {/* Social Coordinates Form */}
          <form onSubmit={handleSaveSocials} className="bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] space-y-4">
            <h2 className="text-base font-bold text-[#e6f1ff] flex items-center space-x-2">
              <FiShare2 className="text-[#4fc3f7]" />
              <span>Social Coordinates &amp; Links</span>
            </h2>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Public Contact Email
              </label>
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="contact@example.com"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  value={profile.phone}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                  placeholder="+94 78 660 9021"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={profile.location}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                  placeholder="Colombo, Western Province, Sri Lanka"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                LinkedIn Profile URL
              </label>
              <input
                type="url"
                name="linkedin"
                value={profile.linkedin}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                GitHub Profile URL
              </label>
              <input
                type="url"
                name="github"
                value={profile.github}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="https://github.com/username"
              />
            </div>

            <button
              type="submit"
              disabled={savingSocials}
              className="px-6 py-2.5 rounded-lg bg-[#112240] border border-[#64ffda] text-[#64ffda] hover:bg-[#64ffda]/10 font-mono text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer"
            >
              {savingSocials ? (
                <div className="w-4 h-4 border-2 border-[#64ffda] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FiSave className="text-sm" />
                  <span>Update Social Links</span>
                </>
              )}
            </button>
          </form>

          {/* Admin Login Security Form */}
          <form onSubmit={handleSaveCredentials} className="bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] space-y-4">
            <h2 className="text-base font-bold text-[#e6f1ff] flex items-center space-x-2">
              <FiLock className="text-[#64ffda]" />
              <span>Admin Login Credentials</span>
            </h2>
            <p className="text-xs font-mono text-[#8892b0]">
              Change the email or password used to sign in to this admin dashboard.
            </p>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Admin Login Email
              </label>
              <input
                type="email"
                value={credForm.newEmail}
                onChange={(e) => setCredForm((prev) => ({ ...prev, newEmail: e.target.value }))}
                className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="admin@portfolio.com"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                Current Password *
              </label>
              <input
                type="password"
                required
                value={credForm.currentPassword}
                onChange={(e) => setCredForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                placeholder="Enter current password"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                  New Password (Optional)
                </label>
                <input
                  type="password"
                  value={credForm.newPassword}
                  onChange={(e) => setCredForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                  placeholder="Min. 8 characters"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-1.5 uppercase">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={credForm.confirmPassword}
                  onChange={(e) => setCredForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                  placeholder="Re-enter new password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingCreds}
              className="px-6 py-2.5 rounded-lg bg-[#112240] border border-[#4fc3f7] text-[#4fc3f7] hover:bg-[#4fc3f7]/10 font-mono text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer"
            >
              {savingCreds ? (
                <div className="w-4 h-4 border-2 border-[#4fc3f7] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FiLock className="text-sm" />
                  <span>Update Admin Credentials</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {cropModalOpen && (
        <ImageCropModal
          imageSrc={cropSourceUrl}
          originalFileName={cropFileName}
          onClose={() => setCropModalOpen(false)}
          onApply={handleApplyCrop}
        />
      )}
    </div>
  );
};

export default ProfileManager;
