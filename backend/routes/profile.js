const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');
const { uploadProfileImage, uploadCV } = require('../middleware/upload');
const { uploadsDir } = require('../paths');

// Helper to safely delete file if it exists
function safeDelete(relativePath, ignorePaths = []) {
  if (!relativePath) return;
  const normalized = relativePath.replace(/\\/g, '/');
  if (ignorePaths.some(p => normalized.endsWith(p))) return;

  const fullPath = path.join(uploadsDir, relativePath);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.error(`Failed to delete file at ${fullPath}:`, err.message);
  }
}

// GET /api/profile - Get profile data (public)
router.get('/', (req, res) => {
  try {
    let profile = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    if (!profile) {
      profile = db.prepare('SELECT * FROM profile LIMIT 1').get();
    }

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile data.'
    });
  }
});

// PUT /api/profile - Update profile details (protected)
router.put('/', authenticateToken, (req, res) => {
  try {
    const {
      name,
      title,
      about,
      email,
      phone,
      location,
      linkedin,
      github,
      hero_intro,
      contact_message
    } = req.body;

    const current = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Profile record does not exist.'
      });
    }

    const updatedName = name !== undefined ? name : current.name;
    const updatedTitle = title !== undefined ? title : current.title;
    const updatedAbout = about !== undefined ? about : current.about;
    const updatedEmail = email !== undefined ? email : current.email;
    const updatedPhone = phone !== undefined ? phone : current.phone;
    const updatedLocation = location !== undefined ? location : current.location;
    const updatedLinkedin = linkedin !== undefined ? linkedin : current.linkedin;
    const updatedGithub = github !== undefined ? github : current.github;
    const updatedHeroIntro = hero_intro !== undefined ? hero_intro : current.hero_intro;
    const updatedContactMessage = contact_message !== undefined ? contact_message : current.contact_message;

    db.prepare(`
      UPDATE profile
      SET name = ?,
          title = ?,
          about = ?,
          email = ?,
          phone = ?,
          location = ?,
          linkedin = ?,
          github = ?,
          hero_intro = ?,
          contact_message = ?
      WHERE id = 1
    `).run(
      updatedName,
      updatedTitle,
      updatedAbout,
      updatedEmail,
      updatedPhone,
      updatedLocation,
      updatedLinkedin,
      updatedGithub,
      updatedHeroIntro,
      updatedContactMessage
    );

    const updatedProfile = db.prepare('SELECT * FROM profile WHERE id = 1').get();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: updatedProfile
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update profile.'
    });
  }
});

// POST /api/profile/image - Upload profile image (protected)
router.post('/image', authenticateToken, (req, res) => {
  uploadProfileImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Error uploading profile image.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided.'
      });
    }

    try {
      const current = db.prepare('SELECT profile_image FROM profile WHERE id = 1').get();
      if (current && current.profile_image) {
        // Delete old image if not the default profile.jpg
        safeDelete(current.profile_image, ['profiles/profile.jpg']);
      }

      const relativePath = `profiles/${req.file.filename}`;
      db.prepare('UPDATE profile SET profile_image = ? WHERE id = 1').run(relativePath);

      const updated = db.prepare('SELECT * FROM profile WHERE id = 1').get();

      return res.status(200).json({
        success: true,
        message: 'Profile image updated successfully.',
        profile_image: relativePath,
        data: updated
      });
    } catch (dbError) {
      console.error('Database error on profile image upload:', dbError);
      return res.status(500).json({
        success: false,
        message: 'Failed to save profile image reference.'
      });
    }
  });
});

// POST /api/profile/cv - Upload CV (protected)
router.post('/cv', authenticateToken, (req, res) => {
  uploadCV.single('cv')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Error uploading CV.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No CV file provided.'
      });
    }

    try {
      const current = db.prepare('SELECT cv_path FROM profile WHERE id = 1').get();
      if (current && current.cv_path) {
        safeDelete(current.cv_path);
      }

      const relativePath = `cv/${req.file.filename}`;
      db.prepare('UPDATE profile SET cv_path = ? WHERE id = 1').run(relativePath);

      const updated = db.prepare('SELECT * FROM profile WHERE id = 1').get();

      return res.status(200).json({
        success: true,
        message: 'CV uploaded successfully.',
        cv_path: relativePath,
        data: updated
      });
    } catch (dbError) {
      console.error('Database error on CV upload:', dbError);
      return res.status(500).json({
        success: false,
        message: 'Failed to save CV reference.'
      });
    }
  });
});

// GET /api/profile/cv/download - Download CV (public)
router.get('/cv/download', (req, res) => {
  try {
    const profile = db.prepare('SELECT cv_path, name FROM profile WHERE id = 1').get();
    if (!profile || !profile.cv_path) {
      return res.status(404).json({
        success: false,
        message: 'CV has not been uploaded yet.'
      });
    }

    const filePath = path.join(uploadsDir, profile.cv_path);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'CV file not found on disk.'
      });
    }

    const downloadFilename = `${(profile.name || 'Resume').replace(/[^a-zA-Z0-9]/g, '_')}_CV.pdf`;
    return res.download(filePath, downloadFilename);
  } catch (error) {
    console.error('Error downloading CV:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to download CV.'
    });
  }
});

module.exports = router;
