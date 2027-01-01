import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiFolder,
  FiCpu,
  FiAward,
  FiMail,
  FiPlus,
  FiArrowUpRight,
  FiRefreshCw,
  FiCheckCircle,
  FiUser,
  FiMessageSquare,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import API from '../utils/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    projectsCount: 0,
    skillsCount: 0,
    certificationsCount: 0,
    unreadMessagesCount: 0,
    totalMessagesCount: 0,
  });
  const [recentMessages, setRecentMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Execute in parallel with individual error resilience
      const [projRes, skillsRes, certRes, msgRes] = await Promise.allSettled([
        API.get('/projects'),
        API.get('/skills'),
        API.get('/certifications'),
        API.get('/contact/messages'),
      ]);

      let projectsCount = 0;
      if (projRes.status === 'fulfilled') {
        const d = projRes.value.data?.data || projRes.value.data;
        projectsCount = Array.isArray(d) ? d.length : 0;
      }

      let skillsCount = 0;
      if (skillsRes.status === 'fulfilled') {
        const d = skillsRes.value.data?.data || skillsRes.value.data;
        if (Array.isArray(d)) {
          // If items have embedded skills:
          if (d.length > 0 && d[0].skills) {
            skillsCount = d.reduce((acc, cat) => acc + (cat.skills?.length || 0), 0);
          } else {
            skillsCount = d.length;
          }
        }
      }

      let certificationsCount = 0;
      if (certRes.status === 'fulfilled') {
        const d = certRes.value.data?.data || certRes.value.data;
        certificationsCount = Array.isArray(d) ? d.length : 0;
      }

      let unreadMessagesCount = 0;
      let totalMessagesCount = 0;
      let recent = [];
      if (msgRes.status === 'fulfilled') {
        const d = msgRes.value.data?.data || msgRes.value.data;
        if (Array.isArray(d)) {
          totalMessagesCount = d.length;
          unreadMessagesCount = d.filter((m) => m.is_read === 0 || m.is_read === false).length;
          recent = d.slice(0, 4);
        }
      }

      setStats({
        projectsCount,
        skillsCount,
        certificationsCount,
        unreadMessagesCount,
        totalMessagesCount,
      });
      setRecentMessages(recent);
    } catch (err) {
      console.error('Error fetching dashboard summary:', err);
      toast.error('Failed to update some metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#233554]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#e6f1ff]">Dashboard Overview</h1>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Real-time status of your portfolio repository, assets &amp; client dispatches.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="p-2.5 rounded-lg bg-[#112240] border border-[#233554] text-[#8892b0] hover:text-[#64ffda] hover:border-[#64ffda] transition-all cursor-pointer"
            title="Refresh Data"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#64ffda]' : ''}`} />
          </button>
          <Link
            to="/admin/projects/new"
            className="px-4 py-2.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-xs font-mono hover:bg-[#64ffda] transition-all flex items-center space-x-2 shadow-lg shadow-[#4fc3f7]/20"
          >
            <FiPlus className="text-sm" />
            <span>Create Project</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Projects Metric */}
        <Link
          to="/admin/projects"
          className="bg-[#112240] p-6 rounded-xl border border-[#233554] hover:border-[#64ffda]/50 hover:shadow-lg hover:shadow-[#64ffda]/5 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono uppercase tracking-wider text-[#8892b0]">
              Total Projects
            </span>
            <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#64ffda] group-hover:border-[#64ffda] transition-colors">
              <FiFolder className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#e6f1ff]">{stats.projectsCount}</span>
            <span className="text-xs font-mono text-[#64ffda] flex items-center">
              <span>Manage</span>
              <FiArrowUpRight className="ml-0.5" />
            </span>
          </div>
        </Link>

        {/* Skills Metric */}
        <Link
          to="/admin/skills"
          className="bg-[#112240] p-6 rounded-xl border border-[#233554] hover:border-[#4fc3f7]/50 hover:shadow-lg hover:shadow-[#4fc3f7]/5 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono uppercase tracking-wider text-[#8892b0]">
              Active Skills
            </span>
            <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#4fc3f7] group-hover:border-[#4fc3f7] transition-colors">
              <FiCpu className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#e6f1ff]">{stats.skillsCount}</span>
            <span className="text-xs font-mono text-[#4fc3f7] flex items-center">
              <span>Manage</span>
              <FiArrowUpRight className="ml-0.5" />
            </span>
          </div>
        </Link>

        {/* Certifications Metric */}
        <Link
          to="/admin/certifications"
          className="bg-[#112240] p-6 rounded-xl border border-[#233554] hover:border-[#64ffda]/50 hover:shadow-lg hover:shadow-[#64ffda]/5 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono uppercase tracking-wider text-[#8892b0]">
              Certificates
            </span>
            <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#64ffda] group-hover:border-[#64ffda] transition-colors">
              <FiAward className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#e6f1ff]">{stats.certificationsCount}</span>
            <span className="text-xs font-mono text-[#64ffda] flex items-center">
              <span>Manage</span>
              <FiArrowUpRight className="ml-0.5" />
            </span>
          </div>
        </Link>

        {/* Unread Inquiries Metric */}
        <Link
          to="/admin/messages"
          className="bg-[#112240] p-6 rounded-xl border border-[#233554] hover:border-yellow-400/50 hover:shadow-lg hover:shadow-yellow-400/5 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono uppercase tracking-wider text-[#8892b0]">
              New Inquiries
            </span>
            <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-yellow-400 group-hover:border-yellow-400 transition-colors">
              <FiMail className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-[#e6f1ff]">{stats.unreadMessagesCount}</span>
              <span className="text-xs font-mono text-[#8892b0]">/ {stats.totalMessagesCount}</span>
            </div>
            <span className="text-xs font-mono text-yellow-400 flex items-center">
              <span>View</span>
              <FiArrowUpRight className="ml-0.5" />
            </span>
          </div>
        </Link>
      </div>

      {/* Quick Launch & Recent Communications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Quick Actions Panel */}
        <div className="lg:col-span-5 bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] space-y-4">
          <h2 className="text-lg font-bold text-[#e6f1ff] flex items-center space-x-2">
            <FiCheckCircle className="text-[#64ffda]" />
            <span>Fast Administrative Actions</span>
          </h2>
          <p className="text-xs font-mono text-[#8892b0]">
            Direct shortcuts to frequently performed maintenance operations.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Link
              to="/admin/projects/new"
              className="p-3.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-[#64ffda] text-[#ccd6f6] hover:text-[#64ffda] text-xs font-mono flex items-center space-x-2 transition-all"
            >
              <FiPlus className="text-[#64ffda]" />
              <span>Add New Project</span>
            </Link>

            <Link
              to="/admin/profile"
              className="p-3.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-[#4fc3f7] text-[#ccd6f6] hover:text-[#4fc3f7] text-xs font-mono flex items-center space-x-2 transition-all"
            >
              <FiUser className="text-[#4fc3f7]" />
              <span>Update Bio &amp; CV</span>
            </Link>

            <Link
              to="/admin/skills"
              className="p-3.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-[#64ffda] text-[#ccd6f6] hover:text-[#64ffda] text-xs font-mono flex items-center space-x-2 transition-all"
            >
              <FiCpu className="text-[#64ffda]" />
              <span>Edit Skill Bars</span>
            </Link>

            <Link
              to="/admin/messages"
              className="p-3.5 rounded-lg bg-[#0a192f] border border-[#233554] hover:border-yellow-400 text-[#ccd6f6] hover:text-yellow-400 text-xs font-mono flex items-center space-x-2 transition-all"
            >
              <FiMessageSquare className="text-yellow-400" />
              <span>Review Messages</span>
            </Link>
          </div>
        </div>

        {/* Recent Inquiries List */}
        <div className="lg:col-span-7 bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#e6f1ff] flex items-center space-x-2">
                <FiMail className="text-[#4fc3f7]" />
                <span>Recent Inquiries</span>
              </h2>
              <Link
                to="/admin/messages"
                className="text-xs font-mono text-[#64ffda] hover:underline"
              >
                View All &rarr;
              </Link>
            </div>

            {recentMessages.length === 0 ? (
              <div className="text-center py-10 text-xs font-mono text-[#8892b0]">
                No contact form submissions recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                {recentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3.5 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-between"
                  >
                    <div className="truncate mr-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-[#e6f1ff] truncate">
                          {msg.name}
                        </span>
                        {!msg.is_read && (
                          <span className="w-2 h-2 rounded-full bg-[#64ffda] flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#8892b0] truncate mt-0.5">
                        {msg.subject || msg.message}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-[#8892b0] flex-shrink-0">
                      {msg.created_at ? msg.created_at.slice(0, 10) : 'Recent'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
