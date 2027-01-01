const express = require('express');
const router = express.Router();
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

// GET /api/skills - Return all categories with their skills (public)
router.get('/', (req, res) => {
  try {
    const categories = db.prepare('SELECT * FROM skill_categories ORDER BY display_order ASC, id ASC').all();
    const skillsStmt = db.prepare('SELECT * FROM skills WHERE category_id = ? ORDER BY display_order ASC, id ASC');

    const result = categories.map(cat => ({
      ...cat,
      skills: skillsStmt.all(cat.id)
    }));

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching skills:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve skills.'
    });
  }
});

// POST /api/skills/categories - Create skill category (protected)
router.post('/categories', authenticateToken, (req, res) => {
  try {
    const { name, display_order } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.'
      });
    }

    const order = display_order !== undefined ? parseInt(display_order, 10) || 0 : 0;
    const info = db.prepare('INSERT INTO skill_categories (name, display_order) VALUES (?, ?)').run(name.trim(), order);
    const newCategory = db.prepare('SELECT * FROM skill_categories WHERE id = ?').get(info.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: {
        ...newCategory,
        skills: []
      }
    });
  } catch (error) {
    console.error('Error creating skill category:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create skill category.'
    });
  }
});

// PUT /api/skills/categories/:id - Update skill category (protected)
router.put('/categories/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM skill_categories WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Skill category not found.'
      });
    }

    const { name, display_order } = req.body;
    const updatedName = name !== undefined ? name.trim() : current.name;
    const updatedOrder = display_order !== undefined ? parseInt(display_order, 10) || 0 : current.display_order;

    if (updatedName === '') {
      return res.status(400).json({
        success: false,
        message: 'Category name cannot be empty.'
      });
    }

    db.prepare('UPDATE skill_categories SET name = ?, display_order = ? WHERE id = ?').run(updatedName, updatedOrder, id);
    const updated = db.prepare('SELECT * FROM skill_categories WHERE id = ?').get(id);
    const skills = db.prepare('SELECT * FROM skills WHERE category_id = ? ORDER BY display_order ASC, id ASC').all(id);

    return res.status(200).json({
      success: true,
      message: 'Skill category updated successfully.',
      data: {
        ...updated,
        skills
      }
    });
  } catch (error) {
    console.error('Error updating skill category:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update skill category.'
    });
  }
});

// DELETE /api/skills/categories/:id - Delete category and its skills (protected)
router.delete('/categories/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM skill_categories WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Skill category not found.'
      });
    }

    db.prepare('DELETE FROM skills WHERE category_id = ?').run(id);
    db.prepare('DELETE FROM skill_categories WHERE id = ?').run(id);

    return res.status(200).json({
      success: true,
      message: 'Skill category and associated skills deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting skill category:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete skill category.'
    });
  }
});

// POST /api/skills - Add skill to category (protected)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { category_id, name, proficiency, display_order } = req.body;

    if (!category_id || !name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category ID and skill name are required.'
      });
    }

    const category = db.prepare('SELECT id FROM skill_categories WHERE id = ?').get(category_id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Specified skill category does not exist.'
      });
    }

    const prof = proficiency !== undefined ? Math.min(100, Math.max(0, parseInt(proficiency, 10) || 80)) : 80;
    const order = display_order !== undefined ? parseInt(display_order, 10) || 0 : 0;

    const info = db.prepare(`
      INSERT INTO skills (category_id, name, proficiency, display_order)
      VALUES (?, ?, ?, ?)
    `).run(category_id, name.trim(), prof, order);

    const newSkill = db.prepare('SELECT * FROM skills WHERE id = ?').get(info.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: 'Skill added successfully.',
      data: newSkill
    });
  } catch (error) {
    console.error('Error adding skill:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add skill.'
    });
  }
});

// PUT /api/skills/:id - Update skill (protected)
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM skills WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.'
      });
    }

    const { category_id, name, proficiency, display_order } = req.body;

    let targetCategoryId = current.category_id;
    if (category_id !== undefined) {
      const category = db.prepare('SELECT id FROM skill_categories WHERE id = ?').get(category_id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Specified category does not exist.'
        });
      }
      targetCategoryId = category_id;
    }

    const updatedName = name !== undefined ? name.trim() : current.name;
    const updatedProf = proficiency !== undefined ? Math.min(100, Math.max(0, parseInt(proficiency, 10) || 80)) : current.proficiency;
    const updatedOrder = display_order !== undefined ? parseInt(display_order, 10) || 0 : current.display_order;

    if (updatedName === '') {
      return res.status(400).json({
        success: false,
        message: 'Skill name cannot be empty.'
      });
    }

    db.prepare(`
      UPDATE skills
      SET category_id = ?,
          name = ?,
          proficiency = ?,
          display_order = ?
      WHERE id = ?
    `).run(targetCategoryId, updatedName, updatedProf, updatedOrder, id);

    const updatedSkill = db.prepare('SELECT * FROM skills WHERE id = ?').get(id);

    return res.status(200).json({
      success: true,
      message: 'Skill updated successfully.',
      data: updatedSkill
    });
  } catch (error) {
    console.error('Error updating skill:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update skill.'
    });
  }
});

// DELETE /api/skills/:id - Delete skill (protected)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM skills WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.'
      });
    }

    db.prepare('DELETE FROM skills WHERE id = ?').run(id);

    return res.status(200).json({
      success: true,
      message: 'Skill deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting skill:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete skill.'
    });
  }
});

module.exports = router;
