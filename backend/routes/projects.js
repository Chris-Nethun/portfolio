const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');
const { uploadProjectThumbnail, uploadProjectFiles } = require('../middleware/upload');
const { uploadsDir } = require('../paths');

// Safe file delete helper
function removeFile(relativePath) {
  if (!relativePath) return;
  const fullPath = path.isAbsolute(relativePath)
    ? relativePath
    : path.join(uploadsDir, relativePath);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.error(`Error deleting file at ${fullPath}:`, err.message);
  }
}

// GET /api/projects - List all projects with their files (public)
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;

    let query = 'SELECT * FROM projects WHERE 1=1';
    const params = [];

    if (category) {
      query += ' AND LOWER(category) = LOWER(?)';
      params.push(category);
    }

    if (search) {
      query += ` AND (
        LOWER(name) LIKE LOWER(?) OR
        LOWER(short_description) LIKE LOWER(?) OR
        LOWER(detailed_description) LIKE LOWER(?) OR
        LOWER(technologies) LIKE LOWER(?)
      )`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY display_order ASC, created_at DESC';

    const projects = db.prepare(query).all(...params);

    // Attach project files to each project
    const allFilesStmt = db.prepare('SELECT * FROM project_files WHERE project_id = ? ORDER BY id ASC');
    const projectsWithFiles = projects.map(proj => {
      const files = allFilesStmt.all(proj.id);
      return {
        ...proj,
        files
      };
    });

    return res.status(200).json({
      success: true,
      data: projectsWithFiles
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve projects.'
    });
  }
});

// GET /api/projects/:id - Get single project with files (public)
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      });
    }

    const files = db.prepare('SELECT * FROM project_files WHERE project_id = ? ORDER BY id ASC').all(id);

    return res.status(200).json({
      success: true,
      data: {
        ...project,
        files
      }
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve project details.'
    });
  }
});

// POST /api/projects - Create project (protected)
router.post('/', authenticateToken, (req, res) => {
  uploadProjectThumbnail.single('thumbnail')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Error uploading thumbnail.'
      });
    }

    try {
      const {
        name,
        category,
        short_description,
        detailed_description,
        technologies,
        objectives,
        findings,
        completion_date,
        github_url,
        demo_url,
        display_order
      } = req.body;

      if (!name || name.trim() === '') {
        if (req.file) {
          removeFile(path.join('projects', req.file.filename));
        }
        return res.status(400).json({
          success: false,
          message: 'Project name is required.'
        });
      }

      const id = uuidv4();
      const thumbnailPath = req.file ? `projects/${req.file.filename}` : (req.body.thumbnail || null);
      const order = display_order !== undefined ? parseInt(display_order, 10) || 0 : 0;

      const stmt = db.prepare(`
        INSERT INTO projects (
          id, name, category, short_description, detailed_description,
          technologies, objectives, findings, completion_date,
          thumbnail, github_url, demo_url, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        name.trim(),
        category || null,
        short_description || null,
        detailed_description || null,
        technologies || null,
        objectives || null,
        findings || null,
        completion_date || null,
        thumbnailPath,
        github_url || null,
        demo_url || null,
        order
      );

      const createdProject = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);

      return res.status(201).json({
        success: true,
        message: 'Project created successfully.',
        data: {
          ...createdProject,
          files: []
        }
      });
    } catch (error) {
      if (req.file) {
        removeFile(path.join('projects', req.file.filename));
      }
      console.error('Error creating project:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create project.'
      });
    }
  });
});

// PUT /api/projects/:id - Update project (protected)
router.put('/:id', authenticateToken, (req, res) => {
  uploadProjectThumbnail.single('thumbnail')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Error uploading thumbnail.'
      });
    }

    try {
      const { id } = req.params;
      const current = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);

      if (!current) {
        if (req.file) {
          removeFile(path.join('projects', req.file.filename));
        }
        return res.status(404).json({
          success: false,
          message: 'Project not found.'
        });
      }

      const {
        name,
        category,
        short_description,
        detailed_description,
        technologies,
        objectives,
        findings,
        completion_date,
        github_url,
        demo_url,
        display_order
      } = req.body;

      let thumbnailPath = current.thumbnail;
      if (req.file) {
        if (current.thumbnail) {
          removeFile(current.thumbnail);
        }
        thumbnailPath = `projects/${req.file.filename}`;
      } else if (req.body.thumbnail !== undefined) {
        thumbnailPath = req.body.thumbnail;
      }

      const updatedName = name !== undefined ? name.trim() : current.name;
      const updatedCategory = category !== undefined ? category : current.category;
      const updatedShortDesc = short_description !== undefined ? short_description : current.short_description;
      const updatedDetailedDesc = detailed_description !== undefined ? detailed_description : current.detailed_description;
      const updatedTechnologies = technologies !== undefined ? technologies : current.technologies;
      const updatedObjectives = objectives !== undefined ? objectives : current.objectives;
      const updatedFindings = findings !== undefined ? findings : current.findings;
      const updatedCompletionDate = completion_date !== undefined ? completion_date : current.completion_date;
      const updatedGithubUrl = github_url !== undefined ? github_url : current.github_url;
      const updatedDemoUrl = demo_url !== undefined ? demo_url : current.demo_url;
      const updatedOrder = display_order !== undefined ? parseInt(display_order, 10) || 0 : current.display_order;

      db.prepare(`
        UPDATE projects
        SET name = ?,
            category = ?,
            short_description = ?,
            detailed_description = ?,
            technologies = ?,
            objectives = ?,
            findings = ?,
            completion_date = ?,
            thumbnail = ?,
            github_url = ?,
            demo_url = ?,
            display_order = ?
        WHERE id = ?
      `).run(
        updatedName,
        updatedCategory,
        updatedShortDesc,
        updatedDetailedDesc,
        updatedTechnologies,
        updatedObjectives,
        updatedFindings,
        updatedCompletionDate,
        thumbnailPath,
        updatedGithubUrl,
        updatedDemoUrl,
        updatedOrder,
        id
      );

      const updatedProject = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
      const files = db.prepare('SELECT * FROM project_files WHERE project_id = ? ORDER BY id ASC').all(id);

      return res.status(200).json({
        success: true,
        message: 'Project updated successfully.',
        data: {
          ...updatedProject,
          files
        }
      });
    } catch (error) {
      if (req.file) {
        removeFile(path.join('projects', req.file.filename));
      }
      console.error('Error updating project:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update project.'
      });
    }
  });
});

// DELETE /api/projects/:id - Delete project and all associated files (protected)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.'
      });
    }

    // Delete thumbnail file
    if (project.thumbnail) {
      removeFile(project.thumbnail);
    }

    // Delete all attached files from disk
    const files = db.prepare('SELECT * FROM project_files WHERE project_id = ?').all(id);
    for (const file of files) {
      removeFile(file.filename);
    }

    // Delete records from database
    db.prepare('DELETE FROM project_files WHERE project_id = ?').run(id);
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);

    return res.status(200).json({
      success: true,
      message: 'Project and all associated files deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting project:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete project.'
    });
  }
});

// POST /api/projects/:id/files - Upload multiple files to project (protected)
router.post('/:id/files', authenticateToken, (req, res) => {
  const { id } = req.params;
  const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found.'
    });
  }

  uploadProjectFiles.array('files', 20)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Error uploading files.'
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded.'
      });
    }

    try {
      const insertStmt = db.prepare(`
        INSERT INTO project_files (project_id, filename, original_name, file_type, file_size)
        VALUES (?, ?, ?, ?, ?)
      `);

      const insertedFiles = [];

      const insertTransaction = db.transaction((files) => {
        for (const file of files) {
          const relativeFilename = `projects/${file.filename}`;
          const ext = path.extname(file.originalname).toLowerCase().replace('.', '') || 'unknown';
          const info = insertStmt.run(id, relativeFilename, file.originalname, ext, file.size);
          insertedFiles.push({
            id: info.lastInsertRowid,
            project_id: id,
            filename: relativeFilename,
            original_name: file.originalname,
            file_type: ext,
            file_size: file.size
          });
        }
      });

      insertTransaction(req.files);

      return res.status(201).json({
        success: true,
        message: `${insertedFiles.length} file(s) uploaded successfully.`,
        data: insertedFiles
      });
    } catch (error) {
      console.error('Error saving project files:', error);
      // Clean up uploaded files on disk if db transaction fails
      for (const file of req.files) {
        removeFile(path.join('projects', file.filename));
      }
      return res.status(500).json({
        success: false,
        message: 'Failed to save uploaded files.'
      });
    }
  });
});

// DELETE /api/projects/:id/files/:fileId - Delete a specific project file (protected)
router.delete('/:id/files/:fileId', authenticateToken, (req, res) => {
  try {
    const { id, fileId } = req.params;

    const file = db.prepare('SELECT * FROM project_files WHERE id = ? AND project_id = ?').get(fileId, id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Project file not found.'
      });
    }

    // Remove file from disk
    removeFile(file.filename);

    // Remove record from database
    db.prepare('DELETE FROM project_files WHERE id = ?').run(fileId);

    return res.status(200).json({
      success: true,
      message: 'Project file deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting project file:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete project file.'
    });
  }
});

module.exports = router;
