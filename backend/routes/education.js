const express = require('express');
const router = express.Router();
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

// GET /api/education - List all education entries ordered by display_order (public)
router.get('/', (req, res) => {
  try {
    const educationList = db.prepare('SELECT * FROM education ORDER BY display_order ASC, id ASC').all();
    return res.status(200).json({
      success: true,
      data: educationList
    });
  } catch (error) {
    console.error('Error fetching education:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve education records.'
    });
  }
});

// POST /api/education - Add education entry (protected)
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      degree,
      field,
      university,
      start_year,
      end_year,
      description,
      coursework,
      achievements,
      display_order
    } = req.body;

    if (!degree || degree.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Degree is required.'
      });
    }

    const order = display_order !== undefined ? parseInt(display_order, 10) || 0 : 0;

    const info = db.prepare(`
      INSERT INTO education (degree, field, university, start_year, end_year, description, coursework, achievements, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      degree.trim(),
      field || null,
      university || null,
      start_year || null,
      end_year || null,
      description || null,
      coursework || null,
      achievements || null,
      order
    );

    const newEducation = db.prepare('SELECT * FROM education WHERE id = ?').get(info.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: 'Education entry created successfully.',
      data: newEducation
    });
  } catch (error) {
    console.error('Error creating education entry:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create education entry.'
    });
  }
});

// PUT /api/education/:id - Update education entry (protected)
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM education WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Education record not found.'
      });
    }

    const {
      degree,
      field,
      university,
      start_year,
      end_year,
      description,
      coursework,
      achievements,
      display_order
    } = req.body;

    const updatedDegree = degree !== undefined ? degree.trim() : current.degree;
    if (updatedDegree === '') {
      return res.status(400).json({
        success: false,
        message: 'Degree cannot be empty.'
      });
    }

    const updatedField = field !== undefined ? field : current.field;
    const updatedUniversity = university !== undefined ? university : current.university;
    const updatedStartYear = start_year !== undefined ? start_year : current.start_year;
    const updatedEndYear = end_year !== undefined ? end_year : current.end_year;
    const updatedDescription = description !== undefined ? description : current.description;
    const updatedCoursework = coursework !== undefined ? coursework : current.coursework;
    const updatedAchievements = achievements !== undefined ? achievements : current.achievements;
    const updatedOrder = display_order !== undefined ? parseInt(display_order, 10) || 0 : current.display_order;

    db.prepare(`
      UPDATE education
      SET degree = ?,
          field = ?,
          university = ?,
          start_year = ?,
          end_year = ?,
          description = ?,
          coursework = ?,
          achievements = ?,
          display_order = ?
      WHERE id = ?
    `).run(
      updatedDegree,
      updatedField,
      updatedUniversity,
      updatedStartYear,
      updatedEndYear,
      updatedDescription,
      updatedCoursework,
      updatedAchievements,
      updatedOrder,
      id
    );

    const updated = db.prepare('SELECT * FROM education WHERE id = ?').get(id);

    return res.status(200).json({
      success: true,
      message: 'Education entry updated successfully.',
      data: updated
    });
  } catch (error) {
    console.error('Error updating education entry:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update education entry.'
    });
  }
});

// DELETE /api/education/:id - Delete education entry (protected)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM education WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Education record not found.'
      });
    }

    db.prepare('DELETE FROM education WHERE id = ?').run(id);

    return res.status(200).json({
      success: true,
      message: 'Education entry deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting education entry:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete education entry.'
    });
  }
});

module.exports = router;
