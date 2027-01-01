const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

// POST /api/auth/login - Admin login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email.trim().toLowerCase());

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = bcrypt.compareSync(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const secret = process.env.JWT_SECRET || 'portfolio_admin_secret_key_2024_change_in_production';
    const payload = { id: admin.id, email: admin.email };
    const token = jwt.sign(payload, secret, { expiresIn: '24h' });

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      admin: payload
    });
  } catch (error) {
    console.error('Error during login:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred during login.'
    });
  }
});

// GET /api/auth/verify - Verify admin token
router.get('/verify', authenticateToken, (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      valid: true,
      admin: req.admin
    });
  } catch (error) {
    console.error('Error during token verification:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred during verification.'
    });
  }
});

// PUT /api/auth/credentials - Update admin email and/or password (protected)
router.put('/credentials', authenticateToken, (req, res) => {
  try {
    const { currentPassword, newEmail, newPassword } = req.body;

    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is required.'
      });
    }

    const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin.id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin account not found.'
      });
    }

    const isMatch = bcrypt.compareSync(currentPassword, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.'
      });
    }

    const updatedEmail = newEmail && newEmail.trim()
      ? newEmail.trim().toLowerCase()
      : admin.email;

    if (newPassword && newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long.'
      });
    }

    const updatedHash = newPassword
      ? bcrypt.hashSync(newPassword, bcrypt.genSaltSync(10))
      : admin.password_hash;

    db.prepare('UPDATE admins SET email = ?, password_hash = ? WHERE id = ?').run(
      updatedEmail,
      updatedHash,
      admin.id
    );

    const secret = process.env.JWT_SECRET || 'portfolio_admin_secret_key_2024_change_in_production';
    const payload = { id: admin.id, email: updatedEmail };
    const token = jwt.sign(payload, secret, { expiresIn: '24h' });

    return res.status(200).json({
      success: true,
      message: 'Admin credentials updated successfully.',
      token,
      admin: payload
    });
  } catch (error) {
    console.error('Error updating credentials:', error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({
        success: false,
        message: 'That email address is already in use.'
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Failed to update admin credentials.'
    });
  }
});

module.exports = router;
