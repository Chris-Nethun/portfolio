const express = require('express');
const router = express.Router();
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const pdfParse = require('pdf-parse');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }
});

// ---- Utility Helpers ----

function parseCsvRows(csvText) {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell !== ''));
}

function inferProjectCategory(text) {
  const lower = (text || '').toLowerCase();
  if (/financ|risk|portfolio|quant|trading|stock|option|econometric|var\b|sharpe|derivative/.test(lower)) {
    return 'Financial Engineering';
  }
  if (/machine learning|deep learning|neural|nlp|llm|ai\b|tensorflow|pytorch|scikit|regression|classification|predict/.test(lower)) {
    return 'Machine Learning';
  }
  if (/power bi|tableau|dashboard|visuali|chart|plotly|streamlit|looker/.test(lower)) {
    return 'Data Visualization';
  }
  if (/data|analytics|sql|excel|pandas|numpy|statistics|etl|pipeline|warehouse/.test(lower)) {
    return 'Data Analytics';
  }
  return 'Data Science';
}

function extractTechnologiesFromText(text) {
  if (!text) return '';
  const knownTech = [
    'Python', 'R', 'SQL', 'Java', 'C#', 'C++', 'JavaScript', 'TypeScript', 'React', 'Node.js',
    'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'Keras', 'SciPy', 'Statsmodels',
    'Power BI', 'Tableau', 'Excel', 'Matplotlib', 'Seaborn', 'Plotly', 'Streamlit',
    'PostgreSQL', 'MySQL', 'SQLite', 'MongoDB', 'Spark', 'Hadoop', 'Airflow', 'dbt',
    'AWS', 'Azure', 'GCP', 'Docker', 'Git', 'Jupyter', 'FastAPI', 'Flask', 'Express'
  ];
  const found = [];
  for (const tech of knownTech) {
    const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, 'i');
    if (regex.test(text)) {
      found.push(tech);
    }
  }
  return found.join(', ');
}

function deduplicateConsecutiveLines(rawText) {
  const rawLines = (rawText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const deduped = [];
  for (const line of rawLines) {
    if (deduped.length === 0 || deduped[deduped.length - 1] !== line) {
      deduped.push(line);
    }
  }
  return deduped;
}

const NOISE_LINE_PATTERNS = [
  /^show credential$/i,
  /^show project$/i,
  /^show all \d+/i,
  /^see more$/i,
  /^\.\.\.see more$/i,
  /^see less$/i,
  /^edit$/i,
  /^add$/i,
  /^back to/i,
  /^licenses & certifications$/i,
  /^projects$/i,
  /^home$/i,
  /^my network$/i,
  /^jobs$/i,
  /^messaging$/i,
  /^notifications$/i,
  /^me$/i,
  /^for business$/i,
  /^try premium/i,
  /^search$/i,
  /^other creators$/i,
  /^page \d+ of \d+$/i,
];

function isNoiseLine(line) {
  return NOISE_LINE_PATTERNS.some((re) => re.test(line));
}

function extractUrls(text) {
  const matches = (text || '').match(/https?:\/\/[^\s)>"']+/gi) || [];
  return matches;
}

function parseLinkedInCertificationsText(rawText) {
  const lines = deduplicateConsecutiveLines(rawText);
  const certs = [];

  // Find indices of "Issued ..." lines which reliably anchor LinkedIn certification blocks
  const issuedRegex = /^Issued\s+([A-Za-z]{3,9}\s+\d{4}|\d{4})(?:\s*[·•-]\s*(.+))?$/i;
  const dateOnlyRegex = /^(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+\d{4}(?:\s*[-–]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+\d{4}|Present|No Expiration Date))?$/i;

  const anchorIndices = [];
  for (let i = 0; i < lines.length; i++) {
    if (issuedRegex.test(lines[i])) {
      anchorIndices.push(i);
    }
  }

  if (anchorIndices.length > 0) {
    for (let idx = 0; idx < anchorIndices.length; idx++) {
      const anchor = anchorIndices[idx];
      const prevAnchor = idx > 0 ? anchorIndices[idx - 1] : -1;
      const nextAnchor = idx + 1 < anchorIndices.length ? anchorIndices[idx + 1] : lines.length;

      // Look back up to 2 non-noise lines for [name, issuer]
      const headerCandidates = [];
      for (let k = anchor - 1; k > prevAnchor && headerCandidates.length < 3; k--) {
        const l = lines[k];
        if (isNoiseLine(l)) break;
        if (/^(Credential ID|Skills:|Expires|http)/i.test(l)) break;
        headerCandidates.unshift(l);
      }

      let name = '';
      let issuer = '';
      if (headerCandidates.length >= 2) {
        // Last two lines before Issued are usually Name then Issuer
        name = headerCandidates[headerCandidates.length - 2];
        issuer = headerCandidates[headerCandidates.length - 1];
      } else if (headerCandidates.length === 1) {
        name = headerCandidates[0];
      }

      const issuedMatch = lines[anchor].match(issuedRegex);
      const dateObtained = issuedMatch ? issuedMatch[1].trim() : '';

      // Look forward until next cert's header lines
      const stopBefore = nextAnchor < lines.length ? Math.max(anchor + 1, nextAnchor - 2) : lines.length;
      let credentialId = '';
      let skills = '';
      let credentialUrl = '';
      const extraDesc = [];

      for (let k = anchor + 1; k < stopBefore; k++) {
        const l = lines[k];
        if (isNoiseLine(l)) continue;
        if (/^Credential ID\s*/i.test(l)) {
          credentialId = l.replace(/^Credential ID\s*/i, '').trim();
        } else if (/^Skills:\s*/i.test(l)) {
          skills = l.replace(/^Skills:\s*/i, '').replace(/\s*[·•]\s*/g, ', ').trim();
        } else if (/^https?:\/\//i.test(l)) {
          credentialUrl = l.trim();
        } else if (!/^Expires/i.test(l) && l.length > 20) {
          extraDesc.push(l);
        }
      }

      const descParts = [];
      if (credentialId) descParts.push(`Credential ID: ${credentialId}`);
      if (skills) descParts.push(`Skills: ${skills}`);
      if (extraDesc.length > 0) descParts.push(extraDesc.join(' '));

      if (name) {
        certs.push({
          name,
          issuer,
          date_obtained: dateObtained,
          description: descParts.join(' | '),
          credential_url: credentialUrl
        });
      }
    }
    return certs;
  }

  // Fallback: split by blank lines or simple "Name - Issuer (Date)" lines
  const blocks = (rawText || '')
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n+/)
    .map((b) => deduplicateConsecutiveLines(b).filter((l) => !isNoiseLine(l)))
    .filter((b) => b.length > 0);

  for (const block of blocks) {
    if (block.length === 1) {
      // Single-line list item (e.g. from LinkedIn Save-to-PDF)
      const line = block[0];
      if (line.length < 3) continue;
      certs.push({
        name: line,
        issuer: '',
        date_obtained: '',
        description: '',
        credential_url: ''
      });
    } else {
      const name = block[0];
      let issuer = '';
      let dateObtained = '';
      let credentialUrl = '';
      const desc = [];

      for (let i = 1; i < block.length; i++) {
        const l = block[i];
        if (!dateObtained && (dateOnlyRegex.test(l) || /^Issued/i.test(l))) {
          dateObtained = l.replace(/^Issued\s+/i, '').trim();
        } else if (!credentialUrl && /^https?:\/\//i.test(l)) {
          credentialUrl = l;
        } else if (!issuer && !/^Credential ID|^Skills:/i.test(l) && l.length < 80) {
          issuer = l;
        } else {
          desc.push(l.replace(/\s*[·•]\s*/g, ', '));
        }
      }

      if (name) {
        certs.push({
          name,
          issuer,
          date_obtained: dateObtained,
          description: desc.join(' | '),
          credential_url: credentialUrl
        });
      }
    }
  }

  return certs;
}

function parseLinkedInProjectsText(rawText) {
  const lines = deduplicateConsecutiveLines(rawText);
  const projects = [];

  const dateRangeRegex = /^(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+)?\d{4}\s*[-–]\s*(?:(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+)?\d{4}|Present)$/i;
  const singleDateRegex = /^(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+\d{4}$/i;

  const anchorIndices = [];
  for (let i = 0; i < lines.length; i++) {
    if (dateRangeRegex.test(lines[i]) || singleDateRegex.test(lines[i])) {
      anchorIndices.push(i);
    }
  }

  if (anchorIndices.length > 0) {
    for (let idx = 0; idx < anchorIndices.length; idx++) {
      const anchor = anchorIndices[idx];
      const prevAnchor = idx > 0 ? anchorIndices[idx - 1] : -1;
      const nextAnchor = idx + 1 < anchorIndices.length ? anchorIndices[idx + 1] : lines.length;

      // Line immediately preceding date is the Project Title
      let name = '';
      for (let k = anchor - 1; k > prevAnchor; k--) {
        if (!isNoiseLine(lines[k])) {
          name = lines[k];
          break;
        }
      }

      const completionDate = lines[anchor];
      const stopBefore = nextAnchor < lines.length ? Math.max(anchor + 1, nextAnchor - 1) : lines.length;

      const bodyLines = [];
      let skillsLine = '';
      let githubUrl = '';
      let demoUrl = '';

      for (let k = anchor + 1; k < stopBefore; k++) {
        const l = lines[k];
        if (isNoiseLine(l)) continue;
        if (/^Skills:\s*/i.test(l)) {
          skillsLine = l.replace(/^Skills:\s*/i, '').replace(/\s*[·•]\s*/g, ', ').trim();
          continue;
        }
        const urls = extractUrls(l);
        for (const u of urls) {
          if (/github\.com/i.test(u) && !githubUrl) githubUrl = u;
          else if (!demoUrl) demoUrl = u;
        }
        if (/^https?:\/\/\S+$/i.test(l)) continue;
        bodyLines.push(l);
      }

      const detailed = bodyLines.join('\n').trim();
      const firstSentence = detailed.split(/(?<=[.!?])\s+/)[0] || detailed.slice(0, 180);
      const shortDesc = firstSentence.length > 200 ? `${firstSentence.slice(0, 197)}...` : firstSentence;
      const technologies = skillsLine || extractTechnologiesFromText(`${name} ${detailed}`);

      if (name) {
        projects.push({
          name,
          category: inferProjectCategory(`${name} ${detailed} ${technologies}`),
          short_description: shortDesc || `Project completed ${completionDate}`,
          detailed_description: detailed,
          technologies,
          completion_date: completionDate,
          github_url: githubUrl,
          demo_url: demoUrl
        });
      }
    }
    return projects;
  }

  // Fallback: blank-line separated project blocks
  const blocks = (rawText || '')
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n+/)
    .map((b) => deduplicateConsecutiveLines(b).filter((l) => !isNoiseLine(l)))
    .filter((b) => b.length > 0);

  for (const block of blocks) {
    const name = block[0];
    const rest = block.slice(1).join('\n');
    const urls = extractUrls(rest);
    const githubUrl = urls.find((u) => /github\.com/i.test(u)) || '';
    const demoUrl = urls.find((u) => !/github\.com/i.test(u)) || '';
    const tech = extractTechnologiesFromText(`${name} ${rest}`);
    const shortDesc = rest.split('\n')[0]?.slice(0, 180) || name;

    if (name && name.length >= 3) {
      projects.push({
        name,
        category: inferProjectCategory(`${name} ${rest} ${tech}`),
        short_description: shortDesc,
        detailed_description: rest,
        technologies: tech,
        completion_date: '',
        github_url: githubUrl,
        demo_url: demoUrl
      });
    }
  }

  return projects;
}

function parseLinkedInPdfText(pdfText) {
  const lines = (pdfText || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^Page \d+ of \d+$/i.test(l));

  const sectionHeaders = new Set([
    'contact',
    'top skills',
    'languages',
    'certifications',
    'licenses & certifications',
    'honors-awards',
    'honors & awards',
    'publications',
    'projects',
    'summary',
    'experience',
    'education',
    'volunteering',
    'skills',
    'courses',
    'organizations'
  ]);

  const extractSection = (targetNames) => {
    const collected = [];
    let capturing = false;
    for (const line of lines) {
      const lower = line.toLowerCase();
      if (targetNames.includes(lower)) {
        capturing = true;
        continue;
      }
      if (capturing && sectionHeaders.has(lower)) {
        capturing = false;
        continue;
      }
      if (capturing) {
        collected.push(line);
      }
    }
    return collected;
  };

  const certLines = extractSection(['certifications', 'licenses & certifications']);
  const projLines = extractSection(['projects']);

  const certifications = [];
  if (certLines.length > 0) {
    // In LinkedIn Profile.pdf, each certification is typically 1 line (or wrapped onto 2 lines if long)
    const parsedFromAnchored = parseLinkedInCertificationsText(certLines.join('\n'));
    if (parsedFromAnchored.length > 0 && certLines.some((l) => /^Issued\s+/i.test(l))) {
      certifications.push(...parsedFromAnchored);
    } else {
      for (const l of certLines) {
        if (l.length < 3 || isNoiseLine(l)) continue;
        // Split optional "Name - Issuer" or "Name | Issuer"
        const parts = l.split(/\s+[|–-]\s+/);
        certifications.push({
          name: parts[0].trim(),
          issuer: parts.length > 1 ? parts.slice(1).join(' - ').trim() : '',
          date_obtained: '',
          description: '',
          credential_url: ''
        });
      }
    }
  }

  const projects = projLines.length > 0 ? parseLinkedInProjectsText(projLines.join('\n')) : [];

  return { certifications, projects };
}

function annotateDuplicates(certifications = [], projects = []) {
  const existingCertNames = new Set(
    db.prepare('SELECT LOWER(TRIM(name)) as name FROM certifications').all().map((r) => r.name)
  );
  const existingProjNames = new Set(
    db.prepare('SELECT LOWER(TRIM(name)) as name FROM projects').all().map((r) => r.name)
  );

  return {
    certifications: certifications.map((c) => ({
      ...c,
      isDuplicate: existingCertNames.has((c.name || '').trim().toLowerCase())
    })),
    projects: projects.map((p) => ({
      ...p,
      isDuplicate: existingProjNames.has((p.name || '').trim().toLowerCase())
    }))
  };
}

// ---- Routes ----

// POST /api/linkedin/parse-text - Smart Paste from LinkedIn pages
router.post('/parse-text', authenticateToken, (req, res) => {
  try {
    const { text, type = 'certifications' } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please paste text copied from your LinkedIn Certifications or Projects page.'
      });
    }

    let certifications = [];
    let projects = [];

    if (type === 'certifications') {
      certifications = parseLinkedInCertificationsText(text);
    } else if (type === 'projects') {
      projects = parseLinkedInProjectsText(text);
    } else {
      certifications = parseLinkedInCertificationsText(text);
      projects = parseLinkedInProjectsText(text);
    }

    const result = annotateDuplicates(certifications, projects);

    return res.status(200).json({
      success: true,
      message: `Found ${result.certifications.length} certification(s) and ${result.projects.length} project(s).`,
      data: result
    });
  } catch (error) {
    console.error('LinkedIn parse-text error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to parse pasted LinkedIn text.'
    });
  }
});

// POST /api/linkedin/parse-csv - Parse official LinkedIn Certifications.csv & Projects.csv
router.post('/parse-csv', authenticateToken, memoryUpload.array('files', 5), (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload Certifications.csv and/or Projects.csv exported from LinkedIn.'
      });
    }

    const certifications = [];
    const projects = [];

    for (const file of files) {
      const content = file.buffer.toString('utf8');
      const rows = parseCsvRows(content);
      if (rows.length < 2) continue;

      const headers = rows[0].map((h) => h.toLowerCase().trim());
      const col = (r, ...names) => {
        for (const n of names) {
          const idx = headers.indexOf(n.toLowerCase());
          if (idx !== -1 && r[idx] !== undefined) return r[idx].trim();
        }
        return '';
      };

      const isCertCsv =
        headers.includes('authority') ||
        headers.includes('license number') ||
        /cert/i.test(file.originalname);

      const isProjCsv =
        !isCertCsv &&
        (headers.includes('title') || headers.includes('description') || /proj/i.test(file.originalname));

      for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        if (isCertCsv) {
          const name = col(r, 'name', 'title', 'certification');
          if (!name) continue;
          const issuer = col(r, 'authority', 'issuer', 'organization');
          const startedOn = col(r, 'started on', 'date', 'issued');
          const finishedOn = col(r, 'finished on', 'expires');
          const licenseNumber = col(r, 'license number', 'credential id');
          const url = col(r, 'url', 'credential url');

          const descParts = [];
          if (licenseNumber) descParts.push(`Credential ID: ${licenseNumber}`);
          if (finishedOn) descParts.push(`Expires: ${finishedOn}`);

          certifications.push({
            name,
            issuer,
            date_obtained: startedOn,
            description: descParts.join(' | '),
            credential_url: url
          });
        } else if (isProjCsv) {
          const name = col(r, 'title', 'name', 'project');
          if (!name) continue;
          const description = col(r, 'description', 'summary');
          const url = col(r, 'url', 'link');
          const startedOn = col(r, 'started on', 'start date');
          const finishedOn = col(r, 'finished on', 'end date');
          const completionDate =
            startedOn && finishedOn
              ? `${startedOn} - ${finishedOn}`
              : finishedOn || startedOn;

          const githubUrl = /github\.com/i.test(url) ? url : '';
          const demoUrl = url && !githubUrl ? url : '';
          const shortDesc =
            description.length > 180
              ? `${description.slice(0, 177)}...`
              : description || `Project (${completionDate || 'LinkedIn'})`;
          const tech = extractTechnologiesFromText(`${name} ${description}`);

          projects.push({
            name,
            category: inferProjectCategory(`${name} ${description} ${tech}`),
            short_description: shortDesc,
            detailed_description: description,
            technologies: tech,
            completion_date: completionDate,
            github_url: githubUrl,
            demo_url: demoUrl
          });
        }
      }
    }

    const result = annotateDuplicates(certifications, projects);
    return res.status(200).json({
      success: true,
      message: `Parsed ${result.certifications.length} certification(s) and ${result.projects.length} project(s) from CSV.`,
      data: result
    });
  } catch (error) {
    console.error('LinkedIn parse-csv error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to parse LinkedIn CSV file(s).'
    });
  }
});

// POST /api/linkedin/parse-pdf - Parse LinkedIn "Save to PDF" Profile.pdf
router.post('/parse-pdf', authenticateToken, memoryUpload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your LinkedIn Profile PDF (More -> Save to PDF on LinkedIn).'
      });
    }

    const parsed = await pdfParse(req.file.buffer);
    const extracted = parseLinkedInPdfText(parsed.text || '');
    const result = annotateDuplicates(extracted.certifications, extracted.projects);

    return res.status(200).json({
      success: true,
      message: `Extracted ${result.certifications.length} certification(s) and ${result.projects.length} project(s) from LinkedIn PDF.`,
      data: result
    });
  } catch (error) {
    console.error('LinkedIn parse-pdf error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to read PDF file. Make sure it is a valid LinkedIn Profile PDF.'
    });
  }
});

// POST /api/linkedin/fetch-url - Attempt respectful public fetch of LinkedIn profile URL
router.post('/fetch-url', authenticateToken, async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your LinkedIn profile URL.'
      });
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`);
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Invalid URL format. Example: https://www.linkedin.com/in/your-username'
      });
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    if (hostname !== 'linkedin.com' && !hostname.endsWith('.linkedin.com')) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid linkedin.com profile URL.'
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    let response;
    try {
      response = await fetch(parsedUrl.toString(), {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; PortfolioImporter/1.0)',
          Accept: 'text/html,application/xhtml+xml'
        }
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok || response.url.includes('/authwall') || response.url.includes('/login')) {
      return res.status(200).json({
        success: false,
        requiresManualExport: true,
        message:
          'LinkedIn requires sign-in to view profile details (HTTP ' +
          response.status +
          '). Use the instant "Smart Paste", "LinkedIn PDF", or "LinkedIn CSV Export" tab above to import your exact certifications and projects cleanly.'
      });
    }

    const html = await response.text();
    const jsonLdMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    const certifications = [];
    const projects = [];

    for (const m of jsonLdMatches) {
      try {
        const obj = JSON.parse(m[1]);
        const items = Array.isArray(obj['@graph']) ? obj['@graph'] : [obj];
        for (const item of items) {
          if (item['@type'] === 'Person') {
            if (Array.isArray(item.hasCredential)) {
              for (const cred of item.hasCredential) {
                if (cred.name) {
                  certifications.push({
                    name: cred.name,
                    issuer: cred.recognizedBy?.name || '',
                    date_obtained: cred.dateCreated || '',
                    description: cred.description || '',
                    credential_url: cred.url || ''
                  });
                }
              }
            }
          }
        }
      } catch {
        // Ignore non-JSON-LD blocks
      }
    }

    if (certifications.length === 0 && projects.length === 0) {
      return res.status(200).json({
        success: false,
        requiresManualExport: true,
        message:
          'LinkedIn hides detailed Certifications and Projects from unauthenticated requests. Switch to "Smart Paste (Instant)", "LinkedIn PDF", or "CSV Export" to import them completely.'
      });
    }

    const result = annotateDuplicates(certifications, projects);
    return res.status(200).json({
      success: true,
      message: `Extracted ${result.certifications.length} certification(s) and ${result.projects.length} project(s).`,
      data: result
    });
  } catch (error) {
    console.error('LinkedIn fetch-url error:', error.message);
    return res.status(200).json({
      success: false,
      requiresManualExport: true,
      message:
        'Could not fetch public LinkedIn data directly because LinkedIn blocks automated profile requests. Please use "Smart Paste (Instant)", "LinkedIn PDF", or "CSV Export" instead.'
    });
  }
});

// POST /api/linkedin/import - Save reviewed certifications and projects into SQLite
router.post('/import', authenticateToken, (req, res) => {
  try {
    const { certifications = [], projects = [], skipDuplicates = true } = req.body;

    if (!Array.isArray(certifications) || !Array.isArray(projects)) {
      return res.status(400).json({
        success: false,
        message: 'certifications and projects must be arrays.'
      });
    }

    if (certifications.length === 0 && projects.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No items selected for import.'
      });
    }

    const existingCertNames = new Set(
      db.prepare('SELECT LOWER(TRIM(name)) as name FROM certifications').all().map((r) => r.name)
    );
    const existingProjNames = new Set(
      db.prepare('SELECT LOWER(TRIM(name)) as name FROM projects').all().map((r) => r.name)
    );

    const maxCertOrder =
      db.prepare('SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM certifications').get().maxOrder || 0;
    const maxProjOrder =
      db.prepare('SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM projects').get().maxOrder || 0;

    const insertCert = db.prepare(`
      INSERT INTO certifications (name, issuer, date_obtained, description, credential_url, display_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertProj = db.prepare(`
      INSERT INTO projects (
        id, name, category, short_description, detailed_description,
        technologies, objectives, findings, completion_date,
        github_url, demo_url, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let certsImported = 0;
    let certsSkipped = 0;
    let projsImported = 0;
    let projsSkipped = 0;

    const runImport = db.transaction(() => {
      let cOrder = maxCertOrder;
      for (const cert of certifications) {
        const cleanName = (cert.name || '').trim();
        if (!cleanName) continue;
        const key = cleanName.toLowerCase();
        if (skipDuplicates && existingCertNames.has(key)) {
          certsSkipped++;
          continue;
        }
        cOrder++;
        insertCert.run(
          cleanName,
          (cert.issuer || '').trim() || null,
          (cert.date_obtained || '').trim() || null,
          (cert.description || '').trim() || null,
          (cert.credential_url || '').trim() || null,
          cOrder
        );
        existingCertNames.add(key);
        certsImported++;
      }

      let pOrder = maxProjOrder;
      for (const proj of projects) {
        const cleanName = (proj.name || '').trim();
        if (!cleanName) continue;
        const key = cleanName.toLowerCase();
        if (skipDuplicates && existingProjNames.has(key)) {
          projsSkipped++;
          continue;
        }
        pOrder++;
        insertProj.run(
          uuidv4(),
          cleanName,
          (proj.category || 'Data Science').trim(),
          (proj.short_description || '').trim() || null,
          (proj.detailed_description || '').trim() || null,
          (proj.technologies || '').trim() || null,
          (proj.objectives || '').trim() || null,
          (proj.findings || '').trim() || null,
          (proj.completion_date || '').trim() || null,
          (proj.github_url || '').trim() || null,
          (proj.demo_url || '').trim() || null,
          pOrder
        );
        existingProjNames.add(key);
        projsImported++;
      }
    });

    runImport();

    return res.status(201).json({
      success: true,
      message: `Imported ${certsImported} certification(s) and ${projsImported} project(s).`,
      data: {
        certificationsImported: certsImported,
        certificationsSkipped: certsSkipped,
        projectsImported: projsImported,
        projectsSkipped: projsSkipped
      }
    });
  } catch (error) {
    console.error('LinkedIn import error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to import items into portfolio database.'
    });
  }
});

module.exports = router;
