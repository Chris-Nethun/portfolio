import React from 'react';
import {
  SiPython,
  SiR,
  SiPandas,
  SiNumpy,
  SiScikitlearn,
  SiScipy,
  SiRstudioide,
  SiGit,
  SiGithub,
  SiIntellijidea,
  SiJupyter,
  SiGooglecolab,
  SiMysql,
  SiPostgresql,
  SiSqlite,
  SiPlotly,
  SiTensorflow,
  SiPytorch,
  SiDocker,
  SiHtml5,
  SiCss,
  SiReact,
  SiJavascript,
  SiTypescript,
  SiNodedotjs,
  SiExpress,
  SiTailwindcss,
  SiVite,
  SiNextdotjs,
  SiMongodb,
  SiBootstrap,
  SiPostman,
  SiGooglecloud,
  SiLinux,
} from 'react-icons/si';
import { FaJava, FaAws } from 'react-icons/fa';
import { DiMsqlServer } from 'react-icons/di';
import { VscVscode } from 'react-icons/vsc';
import { TbBrandCSharp, TbSql } from 'react-icons/tb';
import { PiMicrosoftExcelLogoFill } from 'react-icons/pi';

// Authentic Power BI logo SVG (3 rising golden bars)
const PowerBiLogo = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <rect x="3" y="13" width="4.2" height="8.5" rx="1" fill="#C87E00" />
    <rect x="9.9" y="8.5" width="4.2" height="13" rx="1" fill="#E6AD10" />
    <rect x="16.8" y="3" width="4.2" height="18.5" rx="1" fill="#F2C811" />
  </svg>
);

// Authentic Tableau constellation plus-marks SVG
const TableauLogo = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    {/* Center large plus */}
    <path d="M12 6.5v11M6.5 12h11" stroke="#E97627" strokeWidth="2.1" strokeLinecap="round" />
    {/* Top */}
    <path d="M12 1.8v3.4M10.3 3.5h3.4" stroke="#4E79A7" strokeWidth="1.5" strokeLinecap="round" />
    {/* Bottom */}
    <path d="M12 18.8v3.4M10.3 20.5h3.4" stroke="#59A14F" strokeWidth="1.5" strokeLinecap="round" />
    {/* Left */}
    <path d="M3.5 10.3v3.4M1.8 12h3.4" stroke="#76B7B2" strokeWidth="1.5" strokeLinecap="round" />
    {/* Right */}
    <path d="M20.5 10.3v3.4M18.8 12h3.4" stroke="#E15759" strokeWidth="1.5" strokeLinecap="round" />
    {/* Diagonals */}
    <path d="M6.2 4.8v2.6M4.9 6.1h2.6" stroke="#EDC948" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M17.8 4.8v2.6M16.5 6.1h2.6" stroke="#B07AA1" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M6.2 16.6v2.6M4.9 17.9h2.6" stroke="#4E79A7" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M17.8 16.6v2.6M16.5 17.9h2.6" stroke="#76B7B2" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

/**
 * Returns a brand/tool icon element for skills that have a recognizable logo.
 * Returns null for conceptual/methodological skills (e.g. Regression Analysis,
 * Statistical Analysis, Time Series Analysis) so they render cleanly as text.
 */
export function getSkillIcon(skillName) {
  if (!skillName) return null;
  const key = skillName.trim().toLowerCase();

  switch (key) {
    // Programming Languages
    case 'python':
      return <SiPython className="w-5 h-5 text-[#3776AB] flex-shrink-0" />;
    case 'r':
      return <SiR className="w-5 h-5 text-[#276DC3] flex-shrink-0" />;
    case 'java':
      return <FaJava className="w-5 h-5 text-[#ED8B00] flex-shrink-0" />;
    case 'c#':
    case 'csharp':
      return <TbBrandCSharp className="w-5 h-5 text-[#A179DC] flex-shrink-0" />;
    case 'javascript':
    case 'js':
      return <SiJavascript className="w-5 h-5 text-[#F7DF1E] flex-shrink-0" />;
    case 'typescript':
    case 'ts':
      return <SiTypescript className="w-5 h-5 text-[#3178C6] flex-shrink-0" />;

    // Data Analytics & Visualization
    case 'excel':
    case 'microsoft excel':
      return <PiMicrosoftExcelLogoFill className="w-5 h-5 text-[#21A366] flex-shrink-0" />;
    case 'power bi':
    case 'powerbi':
      return <PowerBiLogo className="w-5 h-5 flex-shrink-0" />;
    case 'sql':
      return <TbSql className="w-5 h-5 text-[#4FC3F7] flex-shrink-0" />;
    case 'tableau':
      return <TableauLogo className="w-5 h-5 flex-shrink-0" />;
    case 'mysql':
      return <SiMysql className="w-5 h-5 text-[#4479A1] flex-shrink-0" />;
    case 'postgresql':
    case 'postgres':
      return <SiPostgresql className="w-5 h-5 text-[#4169E1] flex-shrink-0" />;
    case 'sqlite':
      return <SiSqlite className="w-5 h-5 text-[#64B5F6] flex-shrink-0" />;
    case 'plotly':
      return <SiPlotly className="w-5 h-5 text-[#5B8DEF] flex-shrink-0" />;

    // Data Science & Machine Learning Libraries
    case 'pandas':
      return <SiPandas className="w-5 h-5 text-[#9FA8DA] flex-shrink-0" />;
    case 'numpy':
      return <SiNumpy className="w-5 h-5 text-[#4DABCF] flex-shrink-0" />;
    case 'scikit-learn':
    case 'sklearn':
      return <SiScikitlearn className="w-5 h-5 text-[#F7931E] flex-shrink-0" />;
    case 'scipy':
      return <SiScipy className="w-5 h-5 text-[#4FC3F7] flex-shrink-0" />;
    case 'tensorflow':
      return <SiTensorflow className="w-5 h-5 text-[#FF6F00] flex-shrink-0" />;
    case 'pytorch':
      return <SiPytorch className="w-5 h-5 text-[#EE4C2C] flex-shrink-0" />;

    // Development Tools
    case 'rstudio':
    case 'r studio':
      return <SiRstudioide className="w-5 h-5 text-[#75AADB] flex-shrink-0" />;
    case 'git/github':
    case 'git & github':
      return (
        <span className="inline-flex items-center space-x-1.5 flex-shrink-0">
          <SiGit className="w-4 h-4 text-[#F05032]" />
          <SiGithub className="w-4 h-4 text-[#E6F1FF]" />
        </span>
      );
    case 'git':
      return <SiGit className="w-5 h-5 text-[#F05032] flex-shrink-0" />;
    case 'github':
      return <SiGithub className="w-5 h-5 text-[#E6F1FF] flex-shrink-0" />;
    case 'vs code':
    case 'vscode':
    case 'visual studio code':
      return <VscVscode className="w-5 h-5 text-[#007ACC] flex-shrink-0" />;
    case 'intellij idea':
    case 'intellij':
      return <SiIntellijidea className="w-5 h-5 text-[#FE315D] flex-shrink-0" />;
    case 'jupyter notebook':
    case 'jupyter':
      return <SiJupyter className="w-5 h-5 text-[#F37626] flex-shrink-0" />;
    case 'google colab':
    case 'colab':
      return <SiGooglecolab className="w-5 h-5 text-[#F9AB00] flex-shrink-0" />;
    case 'sql server':
    case 'ms sql server':
    case 'microsoft sql server':
      return <DiMsqlServer className="w-6 h-6 text-[#E53935] flex-shrink-0" />;
    case 'docker':
      return <SiDocker className="w-5 h-5 text-[#2496ED] flex-shrink-0" />;
    case 'html':
    case 'html5':
      return <SiHtml5 className="w-5 h-5 text-[#E34F26] flex-shrink-0" />;
    case 'css':
    case 'css3':
      return <SiCss className="w-5 h-5 text-[#38BDF8] flex-shrink-0" />;
    case 'react':
    case 'react.js':
    case 'reactjs':
      return <SiReact className="w-5 h-5 text-[#61DAFB] flex-shrink-0" />;
    case 'tailwind':
    case 'tailwind css':
    case 'tailwindcss':
      return <SiTailwindcss className="w-5 h-5 text-[#38BDF8] flex-shrink-0" />;
    case 'node.js':
    case 'nodejs':
    case 'node':
      return <SiNodedotjs className="w-5 h-5 text-[#339933] flex-shrink-0" />;
    case 'express':
    case 'express.js':
    case 'expressjs':
      return <SiExpress className="w-5 h-5 text-[#E6F1FF] flex-shrink-0" />;
    case 'vite':
      return <SiVite className="w-5 h-5 text-[#8B5CF6] flex-shrink-0" />;
    case 'next.js':
    case 'nextjs':
      return <SiNextdotjs className="w-5 h-5 text-[#E6F1FF] flex-shrink-0" />;
    case 'mongodb':
      return <SiMongodb className="w-5 h-5 text-[#47A248] flex-shrink-0" />;
    case 'bootstrap':
      return <SiBootstrap className="w-5 h-5 text-[#7952B3] flex-shrink-0" />;
    case 'postman':
      return <SiPostman className="w-5 h-5 text-[#FF6C37] flex-shrink-0" />;
    case 'aws':
      return <FaAws className="w-5 h-5 text-[#FF9900] flex-shrink-0" />;
    case 'gcp':
    case 'google cloud':
      return <SiGooglecloud className="w-5 h-5 text-[#4285F4] flex-shrink-0" />;
    case 'linux':
      return <SiLinux className="w-5 h-5 text-[#FCC624] flex-shrink-0" />;

    default:
      return null;
  }
}
