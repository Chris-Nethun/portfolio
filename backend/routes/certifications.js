const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');
const { uploadCertificationFiles } = require('../middleware/upload');
const { uploadsDir } = require('../paths');

function removeCertFile(relativePath) {
  if (!relativePath) return;
  const fullPath = path.isAbsolute(relativePath)
    ? relativePath
    : path.join(uploadsDir, relativePath);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.error(`Error deleting cert file at ${fullPath}:`, err.message);
  }
}

// GET /api/certifications - List all certifications (public)
router.get('/', (req, res) => {
  try {
    const certs = db.prepare('SELECT * FROM certifications ORDER BY display_order ASC, id ASC').all();
    return res.status(200).json({
      success: true,
      data: certs
    });
  } catch (error) {
    console.error('Error fetching certifications:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve certifications.'
    });
  }
});

// POST /api/certifications - Create certification with optional image/document (protected)
router.post(
  '/',
  authenticateToken,
  uploadCertificationFiles.fields([
    { name: 'image', maxCount: 1 },
    { name: 'document', maxCount: 1 }
  ]),
  (req, res) => {
    try {
      const {
        name,
        issuer,
        date_obtained,
        description,
        credential_url,
        display_order
      } = req.body;

      if (!name || name.trim() === '') {
        // Clean up uploaded files
        if (req.files) {
          if (req.files.image) removeCertFile(path.join('certifications', req.files.image[0].filename));
          if (req.files.document) removeCertFile(path.join('certifications', req.files.document[0].filename));
        }
        return res.status(400).json({
          success: false,
          message: 'Certification name is required.'
        });
      }

      let imagePath = null;
      let documentPath = null;

      if (req.files) {
        if (req.files.image && req.files.image[0]) {
          imagePath = `certifications/${req.files.image[0].filename}`;
        }
        if (req.files.document && req.files.document[0]) {
          documentPath = `certifications/${req.files.document[0].filename}`;
        }
      }

      // Fallback to body paths if passed as text
      if (!imagePath && req.body.image_path) {
        imagePath = req.body.image_path;
      }
      if (!documentPath && req.body.document_path) {
        documentPath = req.body.document_path;
      }

      const order = display_order !== undefined ? parseInt(display_order, 10) || 0 : 0;

      const stmt = db.prepare(`
        INSERT INTO certifications (
          name, issuer, date_obtained, description,
          image_path, document_path, credential_url, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const info = stmt.run(
        name.trim(),
        issuer || null,
        date_obtained || null,
        description || null,
        imagePath,
        documentPath,
        credential_url || null,
        order
      );

      const newCert = db.prepare('SELECT * FROM certifications WHERE id = ?').get(info.lastInsertRowid);

      return res.status(201).json({
        success: true,
        message: 'Certification created successfully.',
        data: newCert
      });
    } catch (error) {
      if (req.files) {
        if (req.files.image) removeCertFile(path.join('certifications', req.files.image[0].filename));
        if (req.files.document) removeCertFile(path.join('certifications', req.files.document[0].filename));
      }
      console.error('Error creating certification:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create certification.'
      });
    }
  }
);

// PUT /api/certifications/:id - Update certification (protected)
router.put(
  '/:id',
  authenticateToken,
  uploadCertificationFiles.fields([
    { name: 'image', maxCount: 1 },
    { name: 'document', maxCount: 1 }
  ]),
  (req, res) => {
    try {
      const { id } = req.params;
      const current = db.prepare('SELECT * FROM certifications WHERE id = ?').get(id);

      if (!current) {
        if (req.files) {
          if (req.files.image) removeCertFile(path.join('certifications', req.files.image[0].filename));
          if (req.files.document) removeCertFile(path.join('certifications', req.files.document[0].filename));
        }
        return res.status(404).json({
          success: false,
          message: 'Certification not found.'
        });
      }

      const {
        name,
        issuer,
        date_obtained,
        description,
        credential_url,
        display_order
      } = req.body;

      let imagePath = current.image_path;
      let documentPath = current.document_path;

      if (req.files) {
        if (req.files.image && req.files.image[0]) {
          if (current.image_path) removeCertFile(current.image_path);
          imagePath = `certifications/${req.files.image[0].filename}`;
        }
        if (req.files.document && req.files.document[0]) {
          if (current.document_path) removeCertFile(current.document_path);
          documentPath = `certifications/${req.files.document[0].filename}`;
        }
      }

      if (req.body.image_path !== undefined && (!req.files || !req.files.image)) {
        imagePath = req.body.image_path;
      }
      if (req.body.document_path !== undefined && (!req.files || !req.files.document)) {
        documentPath = req.body.document_path;
      }

      const updatedName = name !== undefined ? name.trim() : current.name;
      const updatedIssuer = issuer !== undefined ? issuer : current.issuer;
      const updatedDate = date_obtained !== undefined ? date_obtained : current.date_obtained;
      const updatedDesc = description !== undefined ? description : current.description;
      const updatedUrl = credential_url !== undefined ? credential_url : current.credential_url;
      const updatedOrder = display_order !== undefined ? parseInt(display_order, 10) || 0 : current.display_order;

      db.prepare(`
        UPDATE certifications
        SET name = ?,
            issuer = ?,
            date_obtained = ?,
            description = ?,
            image_path = ?,
            document_path = ?,
            credential_url = ?,
            display_order = ?
        WHERE id = ?
      `).run(
        updatedName,
        updatedIssuer,
        updatedDate,
        updatedDesc,
        imagePath,
        documentPath,
        updatedUrl,
        updatedOrder,
        id
      );

      const updated = db.prepare('SELECT * FROM certifications WHERE id = ?').get(id);

      return res.status(200).json({
        success: true,
        message: 'Certification updated successfully.',
        data: updated
      });
    } catch (error) {
      if (req.files) {
        if (req.files.image) removeCertFile(path.join('certifications', req.files.image[0].filename));
        if (req.files.document) removeCertFile(path.join('certifications', req.files.document[0].filename));
      }
      console.error('Error updating certification:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update certification.'
      });
    }
  }
);

// DELETE /api/certifications/:id - Delete certification (protected)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const current = db.prepare('SELECT * FROM certifications WHERE id = ?').get(id);

    if (!current) {
      return res.status(404).json({
        success: false,
        message: 'Certification not found.'
      });
    }

    if (current.image_path) {
      removeCertFile(current.image_path);
    }
    if (current.document_path) {
      removeCertFile(current.document_path);
    }

    db.prepare('DELETE FROM certifications WHERE id = ?').run(id);

    return res.status(200).json({
      success: true,
      message: 'Certification deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting certification:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete certification.'
    });
  }
});

// POST /api/certifications/:id/image - Upload certification image (protected)
router.post('/:id/image', authenticateToken, (req, res) => {
  const { id } = req.params;
  const current = db.prepare('SELECT * FROM certifications WHERE id = ?').get(id);

  if (!current) {
    return res.status(404).json({
      success: false,
      message: 'Certification not found.'
    });
  }

  uploadCertificationFiles.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Error uploading image.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file uploaded.'
      });
    }

    try {
      if (current.image_path) {
        removeCertFile(current.image_path);
      }

      const relativePath = `certifications/${req.file.filename}`;
      db.prepare('UPDATE certifications SET image_path = ? WHERE id = ?').run(relativePath, id);

      const updated = db.prepare('SELECT * FROM certifications WHERE id = ?').get(id);

      return res.status(200).json({
        success: true,
        message: 'Certification image uploaded successfully.',
        image_path: relativePath,
        data: updated
      });
    } catch (error) {
      removeCertFile(path.join('certifications', req.file.filename));
      console.error('Error saving certification image:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update certification image.'
      });
    }
  });
});

// POST /api/certifications/:id/document - Upload certification document (protected)
router.post('/:id/document', authenticateToken, (req, res) => {
  const { id } = req.params;
  const current = db.prepare('SELECT * FROM certifications WHERE id = ?').get(id);

  if (!current) {
    return res.status(404).json({
      success: false,
      message: 'Certification not found.'
    });
  }

  uploadCertificationFiles.single('document')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Error uploading document.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No document file uploaded.'
      });
    }

    try {
      if (current.document_path) {
        removeCertFile(current.document_path);
      }

      const relativePath = `certifications/${req.file.filename}`;
      db.prepare('UPDATE certifications SET document_path = ? WHERE id = ?').run(relativePath, id);

      const updated = db.prepare('SELECT * FROM certifications WHERE id = ?').get(id);

      return res.status(200).json({
        success: true,
        message: 'Certification document uploaded successfully.',
        document_path: relativePath,
        data: updated
      });
    } catch (error) {
      removeCertFile(path.join('certifications', req.file.filename));
      console.error('Error saving certification document:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update certification document.'
      });
    }
  });
});

module.exports = router;
