import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiAward, FiExternalLink, FiCalendar, FiCheckCircle, FiFileText } from 'react-icons/fi';
import API, { getAssetUrl } from '../utils/api';

const fallbackCertifications = [
  {
    id: 1,
    name: 'The Total Data Quality Framework',
    issuer: 'University of Michigan',
    date_obtained: 'May 2026',
    description: 'Credential ID: WGONUKC5O6WZ',
    credential_url: 'https://www.coursera.org/account/accomplishments/records/WGONUKC5O6WZ',
    image_path: '',
  },
  {
    id: 2,
    name: 'Databases and SQL for Data Science with Python',
    issuer: 'IBM',
    date_obtained: 'Mar 2026',
    description: 'Credential ID: N9CESX3HSLKB',
    credential_url: 'https://www.coursera.org/account/accomplishments/records/N9CESX3HSLKB',
    image_path: '',
  },
  {
    id: 3,
    name: 'Python Project for Data Science',
    issuer: 'IBM',
    date_obtained: 'Mar 2026',
    description: 'Credential ID: SLDI0HSTZEAF',
    credential_url: 'https://www.coursera.org/account/accomplishments/records/SLDI0HSTZEAF',
    image_path: '',
  },
  {
    id: 4,
    name: 'Python for Data Science, AI & Development',
    issuer: 'IBM',
    date_obtained: 'Mar 2026',
    description: 'Credential ID: KX59U0X8179U',
    credential_url: 'https://www.coursera.org/account/accomplishments/records/KX59U0X8179U',
    image_path: '',
  },
  {
    id: 5,
    name: 'Data Visualization and Dashboards with Excel and Cognos',
    issuer: 'IBM',
    date_obtained: 'Mar 2026',
    description: 'Credential ID: 2MP7BANLKE7S',
    credential_url: 'https://www.coursera.org/account/accomplishments/records/2MP7BANLKE7S',
    image_path: '',
  },
  {
    id: 6,
    name: 'Power BI Fundamentals',
    issuer: 'Corporate Finance Institute® (CFI)',
    date_obtained: 'Dec 2025',
    description: 'Credential ID: FN6B6WNJW18P',
    credential_url: 'https://www.coursera.org/account/accomplishments/records/FN6B6WNJW18P',
    image_path: '',
  },
  {
    id: 7,
    name: 'Excel Basics for Data Analysis',
    issuer: 'IBM',
    date_obtained: 'Oct 2025',
    description: 'Credential ID: DSSLOJ39U0TL',
    credential_url: 'https://www.coursera.org/account/accomplishments/records/DSSLOJ39U0TL',
    image_path: '',
  },
  {
    id: 8,
    name: 'Introduction to Data Analytics',
    issuer: 'IBM',
    date_obtained: 'Oct 2025',
    description: 'Credential ID: NP7Q1W05DWQN',
    credential_url: 'https://www.coursera.org/account/accomplishments/records/NP7Q1W05DWQN',
    document_path: 'certifications/Coursera NP7Q1W05DWQN.pdf',
    image_path: '',
  },
  {
    id: 9,
    name: 'Python for Beginners',
    issuer: 'University of Moratuwa',
    date_obtained: 'Mar 2023',
    description: 'Credential ID: wg1iH2rS3z',
    credential_url: 'https://open.uom.lk/verify',
    document_path: 'certifications/Python_for_Beginners_E-Certificate.pdf',
    image_path: '',
  },
];

const Certifications = () => {
  const [certifications, setCertifications] = useState(fallbackCertifications);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/certifications')
      .then((res) => {
        const raw = res.data?.data || res.data;
        if (Array.isArray(raw) && raw.length > 0) {
          setCertifications(raw);
        }
      })
      .catch((err) => {
        console.error('Failed to load certifications:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="certifications" className="py-24 px-6 sm:px-10 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex items-center space-x-4 mb-12"
      >
        <span className="font-mono text-sm sm:text-base text-[#64ffda]">06.</span>
        <h2 className="text-2xl sm:text-4xl font-bold text-[#e6f1ff]">Certifications &amp; Credentials</h2>
        <div className="h-px bg-[#233554] flex-1 max-w-xs sm:max-w-md" />
      </motion.div>

      {/* Grid of Certifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certifications.map((cert, idx) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: (idx % 3) * 0.08, duration: 0.5 }}
            className="group h-full"
          >
            <div className="h-full bg-[#112240] rounded-xl border border-[#233554] group-hover:border-[#64ffda]/40 group-hover:shadow-xl group-hover:shadow-[#64ffda]/5 p-6 flex flex-col justify-between transition-[border-color,box-shadow] duration-300">
              <div>
                {/* Header with Icon and Date */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#64ffda] group-hover:border-[#64ffda] transition-colors">
                    <FiAward className="w-5 h-5" />
                  </div>
                  {cert.date_obtained && (
                    <span className="text-[11px] font-mono text-[#8892b0] flex items-center space-x-1">
                      <FiCalendar className="text-[10px]" />
                      <span>{cert.date_obtained}</span>
                    </span>
                  )}
                </div>

                {/* Title & Issuer */}
                <h3 className="text-base font-bold text-[#e6f1ff] group-hover:text-[#64ffda] transition-colors mb-1.5 leading-snug">
                  {cert.name}
                </h3>
                <p className="text-xs font-mono text-[#4fc3f7] mb-3">{cert.issuer}</p>

                {/* Description */}
                {cert.description && (
                  <p className="text-xs text-[#8892b0] leading-relaxed line-clamp-3 mb-4">
                    {cert.description}
                  </p>
                )}
              </div>

              {/* Credential Link */}
              {cert.credential_url || cert.document_path ? (
                <div className="pt-4 border-t border-[#233554]/60 flex items-center justify-between gap-3">
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 text-xs font-mono text-[#64ffda] hover:underline"
                    >
                      <span>Verify Credential</span>
                      <FiExternalLink className="text-[11px]" />
                    </a>
                  )}
                  {cert.document_path && (
                    <a
                      href={getAssetUrl(cert.document_path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-xs font-mono text-[#4fc3f7] hover:underline"
                    >
                      <FiFileText className="text-[11px]" />
                      <span>PDF</span>
                    </a>
                  )}
                </div>
              ) : (
                <div className="pt-4 border-t border-[#233554]/60">
                  <span className="inline-flex items-center space-x-1 text-[11px] font-mono text-[#8892b0]">
                    <FiCheckCircle className="text-[#64ffda] text-xs" />
                    <span>Verified Completion</span>
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Certifications;
