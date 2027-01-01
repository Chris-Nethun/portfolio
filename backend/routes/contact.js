const express = require('express');
const router = express.Router();
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

// Simple email format validator
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// POST /api/contact - Submit contact form message (public)
router.post('/', (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Name is required.'
      });
    }

    if (!email || email.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Email is required.'
      });
    }

    if (!isValidEmail(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message is required.'
      });
    }

    const stmt = db.prepare(`
      INSERT INTO contact_messages (name, email, subject, message)
      VALUES (?, ?, ?, ?)
    `);

    const info = stmt.run(
      name.trim(),
      email.trim(),
      subject ? subject.trim() : 'General Inquiry',
      message.trim()
    );

    const savedMessage = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(info.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully. Thank you for reaching out!',
      data: savedMessage
    });
  } catch (error) {
    console.error('Error submitting contact message:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to send message. Please try again later.'
    });
  }
});

// GET /api/contact/messages - List all messages (protected)
router.get('/messages', authenticateToken, (req, res) => {
  try {
    const { is_read } = req.query;

    let query = 'SELECT * FROM contact_messages';
    const params = [];

    if (is_read !== undefined) {
      query += ' WHERE is_read = ?';
      params.push(parseInt(is_read, 10) === 1 ? 1 : 0);
    }

    query += ' ORDER BY created_at DESC, id DESC';

    const messages = db.prepare(query).all(...params);

    return res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    console.error('Error fetching contact messages:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve messages.'
    });
  }
});

// PUT /api/contact/messages/:id/read - Mark message as read (protected)
router.put('/messages/:id/read', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Message not found.'
      });
    }

    const newReadState = req.body.is_read !== undefined ? (parseInt(req.body.is_read, 10) === 0 ? 0 : 1) : 1;

    db.prepare('UPDATE contact_messages SET is_read = ? WHERE id = ?').run(newReadState, id);
    const updated = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id);

    return res.status(200).json({
      success: true,
      message: `Message marked as ${newReadState === 1 ? 'read' : 'unread'}.`,
      data: updated
    });
  } catch (error) {
    console.error('Error updating message status:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update message status.'
    });
  }
});

// DELETE /api/contact/messages/:id - Delete message (protected)
router.delete('/messages/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Message not found.'
      });
    }

    db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);

    return res.status(200).json({
      success: true,
      message: 'Message deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete message.'
    });
  }
});

module.exports = router;
