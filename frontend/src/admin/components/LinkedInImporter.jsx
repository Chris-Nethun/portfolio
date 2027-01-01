import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUploadCloud,
  FiClipboard,
  FiFileText,
  FiLink,
  FiCheck,
  FiAward,
  FiFolder,
  FiAlertCircle,
  FiTrash2,
  FiExternalLink,
  FiDownload,
} from 'react-icons/fi';
import { FaLinkedin } from 'react-icons/fa';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const TABS = [
  { id: 'paste', label: 'Smart Paste (Instant)', icon: FiClipboard },
  { id: 'csv', label: 'LinkedIn CSV Export', icon: FiUploadCloud },
  { id: 'pdf', label: 'LinkedIn Profile PDF', icon: FiFileText },
  { id: 'url', label: 'Profile URL', icon: FiLink },
];

const LinkedInImporter = () => {
  const [activeTab, setActiveTab] = useState('paste');

  // Smart Paste state
  const [pasteType, setPasteType] = useState('certifications');
  const [pasteText, setPasteText] = useState('');

  // CSV state
  const [csvFiles, setCsvFiles] = useState([]);

  // PDF state
  const [pdfFile, setPdfFile] = useState(null);

  // URL state
  const [profileUrl, setProfileUrl] = useState('');
  const [urlNotice, setUrlNotice] = useState('');

  useEffect(() => {
    API.get('/profile')
      .then((res) => {
        const li = res.data?.data?.linkedin || res.data?.linkedin;
        if (li && li.includes('linkedin.com/in/')) {
          setProfileUrl(li.replace(/\/+$/, ''));
        }
      })
      .catch(() => {});
  }, []);

  // Extracted items & selection state
  const [extracting, setExtracting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [certs, setCerts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [importSummary, setImportSummary] = useState(null);

  const loadExtractedResults = (data) => {
    const incomingCerts = (data?.certifications || []).map((c, idx) => ({
      ...c,
      _key: `cert-${Date.now()}-${idx}`,
      selected: !c.isDuplicate,
    }));
    const incomingProjs = (data?.projects || []).map((p, idx) => ({
      ...p,
      _key: `proj-${Date.now()}-${idx}`,
      selected: !p.isDuplicate,
    }));

    setCerts((prev) => (incomingCerts.length > 0 ? incomingCerts : prev));
    setProjects((prev) => (incomingProjs.length > 0 ? incomingProjs : prev));
    setImportSummary(null);
  };

  // 1. Parse Smart Paste
  const handleParsePaste = async (e) => {
    e.preventDefault();
    if (!pasteText.trim()) {
      toast.error('Please paste your copied LinkedIn section text first.');
      return;
    }
    setExtracting(true);
    setUrlNotice('');
    try {
      const res = await API.post('/linkedin/parse-text', {
        text: pasteText,
        type: pasteType,
      });
      const data = res.data?.data || {};
      const total = (data.certifications?.length || 0) + (data.projects?.length || 0);
      if (total === 0) {
        toast.error('No entries detected. Make sure you copied the list of items from LinkedIn.');
      } else {
        loadExtractedResults(data);
        toast.success(res.data?.message || `Extracted ${total} item(s)!`);
      }
    } catch (err) {
      console.error('Smart paste parse error:', err);
      toast.error(err.response?.data?.message || 'Failed to parse pasted text.');
    } finally {
      setExtracting(false);
    }
  };

  // 2. Parse LinkedIn CSV Export
  const handleParseCsv = async (e) => {
    e.preventDefault();
    if (csvFiles.length === 0) {
      toast.error('Please select Certifications.csv and/or Projects.csv.');
      return;
    }
    setExtracting(true);
    setUrlNotice('');
    const formData = new FormData();
    csvFiles.forEach((f) => formData.append('files', f));

    try {
      const res = await API.post('/linkedin/parse-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const data = res.data?.data || {};
      const total = (data.certifications?.length || 0) + (data.projects?.length || 0);
      if (total === 0) {
        toast.error('No certifications or projects found in the uploaded CSV file(s).');
      } else {
        loadExtractedResults(data);
        toast.success(res.data?.message || `Parsed ${total} item(s) from CSV!`);
      }
    } catch (err) {
      console.error('CSV parse error:', err);
      toast.error(err.response?.data?.message || 'Failed to parse CSV file(s).');
    } finally {
      setExtracting(false);
    }
  };

  // 3. Parse LinkedIn Save-to-PDF
  const handleParsePdf = async (e) => {
    e.preventDefault();
    if (!pdfFile) {
      toast.error('Please select your LinkedIn Profile.pdf file.');
      return;
    }
    setExtracting(true);
    setUrlNotice('');
    const formData = new FormData();
    formData.append('file', pdfFile);

    try {
      const res = await API.post('/linkedin/parse-pdf', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const data = res.data?.data || {};
      const total = (data.certifications?.length || 0) + (data.projects?.length || 0);
      if (total === 0) {
        toast.error('No Certifications or Projects section detected in this PDF. Try Smart Paste or CSV Export.');
      } else {
        loadExtractedResults(data);
        toast.success(res.data?.message || `Extracted ${total} item(s) from PDF!`);
      }
    } catch (err) {
      console.error('PDF parse error:', err);
      toast.error(err.response?.data?.message || 'Failed to parse LinkedIn PDF.');
    } finally {
      setExtracting(false);
    }
  };

  // 4. Attempt Public Profile URL fetch
  const handleFetchUrl = async (e) => {
    e.preventDefault();
    if (!profileUrl.trim()) {
      toast.error('Please enter your LinkedIn profile URL.');
      return;
    }
    setExtracting(true);
    setUrlNotice('');
    try {
      const res = await API.post('/linkedin/fetch-url', { url: profileUrl.trim() });
      if (res.data?.success && res.data?.data) {
        loadExtractedResults(res.data.data);
        toast.success(res.data.message);
      } else {
        setUrlNotice(
          res.data?.message ||
            'LinkedIn requires sign-in to access profile details. Use Smart Paste, LinkedIn CSV Export, or Save-to-PDF instead.'
        );
      }
    } catch (err) {
      console.error('URL fetch error:', err);
      toast.error(err.response?.data?.message || 'Failed to check LinkedIn URL.');
    } finally {
      setExtracting(false);
    }
  };

  // Inline item editors
  const updateCert = (key, field, value) => {
    setCerts((prev) => prev.map((c) => (c._key === key ? { ...c, [field]: value } : c)));
  };

  const removeCert = (key) => {
    setCerts((prev) => prev.filter((c) => c._key !== key));
  };

  const updateProject = (key, field, value) => {
    setProjects((prev) => prev.map((p) => (p._key === key ? { ...p, [field]: value } : p)));
  };

  const removeProject = (key) => {
    setProjects((prev) => prev.filter((p) => p._key !== key));
  };

  const selectedCerts = certs.filter((c) => c.selected && c.name?.trim());
  const selectedProjects = projects.filter((p) => p.selected && p.name?.trim());
  const totalSelected = selectedCerts.length + selectedProjects.length;

  // Bulk import into SQLite
  const handleImportSelected = async () => {
    if (totalSelected === 0) {
      toast.error('Select at least one certification or project to import.');
      return;
    }

    setImporting(true);
    try {
      const res = await API.post('/linkedin/import', {
        certifications: selectedCerts,
        projects: selectedProjects,
        skipDuplicates: true,
      });

      const stats = res.data?.data;
      setImportSummary(stats);
      toast.success(res.data?.message || 'Imported successfully!');

      // Clear imported items from preview
      setCerts((prev) => prev.filter((c) => !c.selected));
      setProjects((prev) => prev.filter((p) => !p.selected));
    } catch (err) {
      console.error('Bulk import error:', err);
      toast.error(err.response?.data?.message || 'Failed to import selected items.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#233554] pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#0a66c2]/20 border border-[#0a66c2]/50 flex items-center justify-center text-[#4fc3f7]">
              <FaLinkedin className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#e6f1ff]">LinkedIn Extractor &amp; Importer</h1>
              <p className="text-xs font-mono text-[#8892b0] mt-0.5">
                Extract your Certificates &amp; Projects from LinkedIn, review them, and publish directly to your portfolio.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Method Selector Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setUrlNotice('');
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center space-x-2.5 ${
                active
                  ? 'bg-[#112240] border-[#64ffda] text-[#64ffda] shadow-md shadow-[#64ffda]/10'
                  : 'bg-[#112240]/60 border-[#233554] text-[#8892b0] hover:text-[#e6f1ff] hover:border-[#4fc3f7]/50'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="text-xs font-mono font-semibold truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Input Panel per Tab */}
      <div className="bg-[#112240] border border-[#233554] rounded-xl p-6 sm:p-8 space-y-5">
        {activeTab === 'paste' && (
          <form onSubmit={handleParsePaste} className="space-y-5">
            <div className="p-4 rounded-lg bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6] space-y-2">
              <p className="text-[#64ffda] font-bold">Fastest Method (Takes 10 seconds):</p>
              <p>
                1. Open your LinkedIn <strong>Licenses &amp; certifications</strong> page or{' '}
                <strong>Projects</strong> page:
              </p>
              {profileUrl && profileUrl.includes('linkedin.com/in/') && (
                <div className="flex flex-wrap gap-2 py-1">
                  <a
                    href={`${profileUrl.replace(/\/+$/, '')}/details/certifications/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-[#112240] border border-[#64ffda]/50 text-[#64ffda] hover:bg-[#64ffda]/10 transition-colors"
                  >
                    <span>Open My LinkedIn Certifications</span>
                    <FiExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={`${profileUrl.replace(/\/+$/, '')}/details/projects/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-[#112240] border border-[#4fc3f7]/50 text-[#4fc3f7] hover:bg-[#4fc3f7]/10 transition-colors"
                  >
                    <span>Open My LinkedIn Projects</span>
                    <FiExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
              <p>
                2. Press <kbd className="px-1.5 py-0.5 bg-[#112240] border border-[#233554] rounded">Ctrl+A</kbd> then{' '}
                <kbd className="px-1.5 py-0.5 bg-[#112240] border border-[#233554] rounded">Ctrl+C</kbd> (or select just the list).
              </p>
              <p>3. Choose the section type below, paste here, and click <strong>Extract Items</strong>.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-mono uppercase text-[#8892b0]">Extracting:</span>
              <button
                type="button"
                onClick={() => setPasteType('certifications')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-all ${
                  pasteType === 'certifications'
                    ? 'bg-[#64ffda]/15 border-[#64ffda] text-[#64ffda]'
                    : 'bg-[#0a192f] border-[#233554] text-[#8892b0]'
                }`}
              >
                Certificates
              </button>
              <button
                type="button"
                onClick={() => setPasteType('projects')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-all ${
                  pasteType === 'projects'
                    ? 'bg-[#4fc3f7]/15 border-[#4fc3f7] text-[#4fc3f7]'
                    : 'bg-[#0a192f] border-[#233554] text-[#8892b0]'
                }`}
              >
                Projects
              </button>
            </div>

            <textarea
              rows={8}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={
                pasteType === 'certifications'
                  ? 'Paste your LinkedIn Licenses & Certifications text here...\n\nExample:\nMachine Learning Specialization\nDeepLearning.AI\nIssued Nov 2024\nCredential ID NP7Q1W05DWQN\nSkills: Python · Machine Learning'
                  : 'Paste your LinkedIn Projects text here...\n\nExample:\nPortfolio Risk Optimizer\nJan 2024 - May 2024\nBuilt a Monte Carlo & VaR optimization dashboard using Python and Power BI.\nSkills: Python · Pandas · Power BI'
              }
              className="w-full p-4 bg-[#0a192f] border border-[#233554] rounded-lg text-xs font-mono text-[#ccd6f6] placeholder-[#8892b0]/40 focus:outline-none focus:border-[#64ffda] resize-y leading-relaxed"
            />

            <button
              type="submit"
              disabled={extracting}
              className="px-6 py-2.5 rounded-lg bg-[#64ffda] text-[#020c1b] font-bold text-xs font-mono hover:bg-[#4fc3f7] transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              {extracting ? (
                <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FiDownload className="w-4 h-4" />
                  <span>Extract {pasteType === 'certifications' ? 'Certificates' : 'Projects'}</span>
                </>
              )}
            </button>
          </form>
        )}

        {activeTab === 'csv' && (
          <form onSubmit={handleParseCsv} className="space-y-5">
            <div className="p-4 rounded-lg bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6] space-y-1.5">
              <p className="text-[#64ffda] font-bold">Official LinkedIn Data Export (Most Accurate — Includes URLs &amp; Credential IDs):</p>
              <p>
                1. On LinkedIn, go to <strong>Me → Settings &amp; Privacy → Data privacy → Get a copy of your data</strong>.
              </p>
              <p>
                2. Select <strong>Want something in particular?</strong> (or full archive) and download the ZIP.
              </p>
              <p>
                3. Upload <strong>Certifications.csv</strong> and/or <strong>Projects.csv</strong> below (you can select both at once).
              </p>
            </div>

            <label className="block border-2 border-dashed border-[#233554] hover:border-[#64ffda] rounded-xl p-8 text-center bg-[#0a192f]/70 cursor-pointer transition-colors">
              <FiUploadCloud className="w-8 h-8 text-[#64ffda] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#e6f1ff]">
                Click to choose Certifications.csv / Projects.csv
              </p>
              <p className="text-xs font-mono text-[#8892b0] mt-1">
                Accepts one or multiple LinkedIn .csv files
              </p>
              <input
                type="file"
                accept=".csv,text/csv"
                multiple
                onChange={(e) => setCsvFiles(Array.from(e.target.files || []))}
                className="hidden"
              />
            </label>

            {csvFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {csvFiles.map((f) => (
                  <span
                    key={f.name}
                    className="px-3 py-1 rounded-full bg-[#0a192f] border border-[#64ffda]/40 text-xs font-mono text-[#64ffda]"
                  >
                    {f.name}
                  </span>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={extracting || csvFiles.length === 0}
              className="px-6 py-2.5 rounded-lg bg-[#64ffda] text-[#020c1b] font-bold text-xs font-mono hover:bg-[#4fc3f7] transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              {extracting ? (
                <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FiUploadCloud className="w-4 h-4" />
                  <span>Parse LinkedIn CSV(s)</span>
                </>
              )}
            </button>
          </form>
        )}

        {activeTab === 'pdf' && (
          <form onSubmit={handleParsePdf} className="space-y-5">
            <div className="p-4 rounded-lg bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6] space-y-1.5">
              <p className="text-[#4fc3f7] font-bold">1-Click LinkedIn Profile PDF:</p>
              <p>1. Open your own LinkedIn profile page.</p>
              <p>
                2. Click <strong>Resources</strong> (or <strong>More</strong>) under your headline →{' '}
                <strong>Save to PDF</strong>.
              </p>
              <p>3. Upload the downloaded <strong>Profile.pdf</strong> below to extract Certifications and Projects.</p>
            </div>

            <label className="block border-2 border-dashed border-[#233554] hover:border-[#4fc3f7] rounded-xl p-8 text-center bg-[#0a192f]/70 cursor-pointer transition-colors">
              <FiFileText className="w-8 h-8 text-[#4fc3f7] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#e6f1ff]">
                {pdfFile ? pdfFile.name : 'Click to choose LinkedIn Profile.pdf'}
              </p>
              <p className="text-xs font-mono text-[#8892b0] mt-1">PDF files up to 15 MB</p>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={extracting || !pdfFile}
              className="px-6 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-bold text-xs font-mono hover:bg-[#64ffda] transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              {extracting ? (
                <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FiFileText className="w-4 h-4" />
                  <span>Extract from Profile PDF</span>
                </>
              )}
            </button>
          </form>
        )}

        {activeTab === 'url' && (
          <form onSubmit={handleFetchUrl} className="space-y-5">
            <div className="p-4 rounded-lg bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#8892b0]">
              Enter your public LinkedIn profile URL. Note: LinkedIn restricts unauthenticated scraping on most accounts — if blocked, you can switch directly to <strong className="text-[#64ffda]">Smart Paste</strong>, <strong className="text-[#64ffda]">CSV Export</strong>, or <strong className="text-[#64ffda]">Profile PDF</strong>.
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-[#ccd6f6] mb-1.5">
                LinkedIn Profile URL
              </label>
              <input
                type="url"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
                placeholder="https://www.linkedin.com/in/your-username"
                className="w-full px-4 py-2.5 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
              />
            </div>

            {urlNotice && (
              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-xs font-mono text-yellow-200 space-y-3">
                <div className="flex items-start space-x-2.5">
                  <FiAlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <p>{urlNotice}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('paste')}
                    className="px-3 py-1.5 rounded bg-[#64ffda] text-[#020c1b] font-bold text-xs cursor-pointer"
                  >
                    Use Smart Paste (Instant)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('pdf')}
                    className="px-3 py-1.5 rounded bg-[#0a192f] border border-[#4fc3f7] text-[#4fc3f7] text-xs cursor-pointer"
                  >
                    Upload LinkedIn PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('csv')}
                    className="px-3 py-1.5 rounded bg-[#0a192f] border border-[#64ffda] text-[#64ffda] text-xs cursor-pointer"
                  >
                    Upload LinkedIn CSV
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={extracting}
              className="px-6 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-bold text-xs font-mono hover:bg-[#64ffda] transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              {extracting ? (
                <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FiLink className="w-4 h-4" />
                  <span>Check Public Profile</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Import Success Banner */}
      {importSummary && (
        <div className="p-5 rounded-xl bg-[#64ffda]/10 border border-[#64ffda]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs font-mono text-[#e6f1ff] space-y-1">
            <p className="font-bold text-[#64ffda] text-sm">Import Complete!</p>
            <p>
              Added <strong>{importSummary.certificationsImported}</strong> certificate(s) (
              {importSummary.certificationsSkipped} duplicate skipped) and{' '}
              <strong>{importSummary.projectsImported}</strong> project(s) (
              {importSummary.projectsSkipped} duplicate skipped).
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              to="/admin/certifications"
              className="px-3.5 py-2 rounded-lg bg-[#0a192f] border border-[#64ffda] text-[#64ffda] text-xs font-mono flex items-center space-x-1.5"
            >
              <span>View Certificates</span>
              <FiExternalLink className="w-3 h-3" />
            </Link>
            <Link
              to="/admin/projects"
              className="px-3.5 py-2 rounded-lg bg-[#0a192f] border border-[#4fc3f7] text-[#4fc3f7] text-xs font-mono flex items-center space-x-1.5"
            >
              <span>View Projects</span>
              <FiExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Review & Edit Extracted Items */}
      {(certs.length > 0 || projects.length > 0) && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#112240] p-5 rounded-xl border border-[#64ffda]/40">
            <div>
              <h2 className="text-lg font-bold text-[#e6f1ff]">
                Review Extracted Items ({certs.length} Certificates, {projects.length} Projects)
              </h2>
              <p className="text-xs font-mono text-[#8892b0]">
                Edit any field inline, check the items you want, and click Import to add them to your portfolio.
              </p>
            </div>
            <button
              type="button"
              disabled={importing || totalSelected === 0}
              onClick={handleImportSelected}
              className="px-5 py-3 rounded-lg bg-[#64ffda] text-[#020c1b] font-bold text-xs font-mono hover:bg-[#4fc3f7] transition-all flex items-center space-x-2 disabled:opacity-50 cursor-pointer flex-shrink-0"
            >
              {importing ? (
                <div className="w-4 h-4 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FiCheck className="w-4 h-4" />
                  <span>Import Selected ({totalSelected})</span>
                </>
              )}
            </button>
          </div>

          {/* Certificates Review List */}
          {certs.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-mono uppercase tracking-wider text-[#64ffda] flex items-center space-x-2">
                <FiAward />
                <span>Extracted Certificates ({certs.length})</span>
              </h3>

              {certs.map((cert) => (
                <div
                  key={cert._key}
                  className="bg-[#112240] border border-[#233554] rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <label className="flex items-center space-x-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cert.selected}
                        onChange={(e) => updateCert(cert._key, 'selected', e.target.checked)}
                        className="w-4 h-4 accent-[#64ffda]"
                      />
                      <span className="text-xs font-mono text-[#e6f1ff] font-semibold">
                        Include in Import
                      </span>
                      {cert.isDuplicate && (
                        <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300 text-[10px] font-mono">
                          Already in Portfolio
                        </span>
                      )}
                    </label>

                    <button
                      type="button"
                      onClick={() => removeCert(cert._key)}
                      className="p-1.5 rounded bg-[#0a192f] text-red-400 hover:text-red-300 cursor-pointer"
                      title="Remove from preview"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={cert.name || ''}
                      onChange={(e) => updateCert(cert._key, 'name', e.target.value)}
                      placeholder="Certificate Name *"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#e6f1ff] focus:outline-none focus:border-[#64ffda]"
                    />
                    <input
                      type="text"
                      value={cert.issuer || ''}
                      onChange={(e) => updateCert(cert._key, 'issuer', e.target.value)}
                      placeholder="Issuing Organization"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                    />
                    <input
                      type="text"
                      value={cert.date_obtained || ''}
                      onChange={(e) => updateCert(cert._key, 'date_obtained', e.target.value)}
                      placeholder="Date (e.g. Nov 2024)"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={cert.description || ''}
                      onChange={(e) => updateCert(cert._key, 'description', e.target.value)}
                      placeholder="Credential ID / Skills / Notes"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                    />
                    <input
                      type="url"
                      value={cert.credential_url || ''}
                      onChange={(e) => updateCert(cert._key, 'credential_url', e.target.value)}
                      placeholder="Credential Verification URL"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Projects Review List */}
          {projects.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-mono uppercase tracking-wider text-[#4fc3f7] flex items-center space-x-2">
                <FiFolder />
                <span>Extracted Projects ({projects.length})</span>
              </h3>

              {projects.map((proj) => (
                <div
                  key={proj._key}
                  className="bg-[#112240] border border-[#233554] rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <label className="flex items-center space-x-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={proj.selected}
                        onChange={(e) => updateProject(proj._key, 'selected', e.target.checked)}
                        className="w-4 h-4 accent-[#4fc3f7]"
                      />
                      <span className="text-xs font-mono text-[#e6f1ff] font-semibold">
                        Include in Import
                      </span>
                      {proj.isDuplicate && (
                        <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300 text-[10px] font-mono">
                          Already in Portfolio
                        </span>
                      )}
                    </label>

                    <button
                      type="button"
                      onClick={() => removeProject(proj._key)}
                      className="p-1.5 rounded bg-[#0a192f] text-red-400 hover:text-red-300 cursor-pointer"
                      title="Remove from preview"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={proj.name || ''}
                      onChange={(e) => updateProject(proj._key, 'name', e.target.value)}
                      placeholder="Project Name *"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#e6f1ff] focus:outline-none focus:border-[#4fc3f7]"
                    />
                    <input
                      type="text"
                      value={proj.category || ''}
                      onChange={(e) => updateProject(proj._key, 'category', e.target.value)}
                      placeholder="Category (e.g. Data Science)"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#4fc3f7]"
                    />
                    <input
                      type="text"
                      value={proj.completion_date || ''}
                      onChange={(e) => updateProject(proj._key, 'completion_date', e.target.value)}
                      placeholder="Date (e.g. Jan 2024 - May 2024)"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#4fc3f7]"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={proj.detailed_description || proj.short_description || ''}
                    onChange={(e) => {
                      updateProject(proj._key, 'detailed_description', e.target.value);
                      updateProject(
                        proj._key,
                        'short_description',
                        e.target.value.length > 180 ? `${e.target.value.slice(0, 177)}...` : e.target.value
                      );
                    }}
                    placeholder="Project description..."
                    className="w-full px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#4fc3f7] resize-none"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={proj.technologies || ''}
                      onChange={(e) => updateProject(proj._key, 'technologies', e.target.value)}
                      placeholder="Technologies (comma-separated)"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#4fc3f7]"
                    />
                    <input
                      type="url"
                      value={proj.github_url || ''}
                      onChange={(e) => updateProject(proj._key, 'github_url', e.target.value)}
                      placeholder="GitHub URL"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#4fc3f7]"
                    />
                    <input
                      type="url"
                      value={proj.demo_url || ''}
                      onChange={(e) => updateProject(proj._key, 'demo_url', e.target.value)}
                      placeholder="Project / Demo URL"
                      className="px-3 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs text-[#ccd6f6] focus:outline-none focus:border-[#4fc3f7]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LinkedInImporter;
