const express = require('express');
const router = express.Router();
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

// GET /api/experience - List all experience entries ordered by display_order (public)
router.get('/', (req, res) => {
  try {
    const experienceList = db.prepare('SELECT * FROM experience ORDER BY display_order ASC, id ASC').all();
    return res.status(200).json({
      success: true,
      data: experienceList
    });
  } catch (error) {
    console.error('Error fetching experience:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve experience records.'
    });
  }
});

// POST /api/experience - Add experience entry (protected)
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      title,
      company,
      location,
      start_date,
      end_date,
      description,
      display_order
    } = req.body;

    if (!title || !title.trim() || !company || !company.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title and company are required.'
      });
    }

    const order = display_order !== undefined ? parseInt(display_order, 10) || 0 : 0;

    const info = db.prepare(`
      INSERT INTO experience (title, company, location, start_date, end_date, description, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      title.trim(),
      company.trim(),
      location || null,
      start_date || null,
      end_date || null,
      description || null,
      order
    );

    const newExperience = db.prepare('SELECT * FROM experience WHERE id = ?').get(info.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: 'Experience entry created successfully.',
      data: newExperience
    });
  } catch (error) {
    console.error('Error creating experience entry:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create experience entry.'
    });
  }
});

// PUT /api/experience/:id - Update experience entry (protected)
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM experience WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Experience record not found.'
      });
    }

    const {
      title,
      company,
      location,
      start_date,
      end_date,
      description,
      display_order
    } = req.body;

    const updatedTitle = title !== undefined ? title.trim() : current.title;
    const updatedCompany = company !== undefined ? company.trim() : current.company;
    if (!updatedTitle || !updatedCompany) {
      return res.status(400).json({
        success: false,
        message: 'Title and company cannot be empty.'
      });
    }

    const updatedLocation = location !== undefined ? location : current.location;
    const updatedStartDate = start_date !== undefined ? start_date : current.start_date;
    const updatedEndDate = end_date !== undefined ? end_date : current.end_date;
    const updatedDescription = description !== undefined ? description : current.description;
    const updatedOrder = display_order !== undefined ? parseInt(display_order, 10) || 0 : current.display_order;

    db.prepare(`
      UPDATE experience
      SET title = ?,
          company = ?,
          location = ?,
          start_date = ?,
          end_date = ?,
          description = ?,
          display_order = ?
      WHERE id = ?
    `).run(
      updatedTitle,
      updatedCompany,
      updatedLocation,
      updatedStartDate,
      updatedEndDate,
      updatedDescription,
      updatedOrder,
      id
    );

    const updated = db.prepare('SELECT * FROM experience WHERE id = ?').get(id);

    return res.status(200).json({
      success: true,
      message: 'Experience entry updated successfully.',
      data: updated
    });
  } catch (error) {
    console.error('Error updating experience entry:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update experience entry.'
    });
  }
});

// DELETE /api/experience/:id - Delete experience entry (protected)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM experience WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Experience record not found.'
      });
    }

    db.prepare('DELETE FROM experience WHERE id = ?').run(id);

    return res.status(200).json({
      success: true,
      message: 'Experience entry deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting experience entry:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete experience entry.'
    });
  }
});

module.exports = router;
