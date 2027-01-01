import React, { useState, useEffect } from 'react';
import {
  FiMail,
  FiTrash2,
  FiCheck,
  FiChevronDown,
  FiChevronUp,
  FiCalendar,
  FiUser,
  FiRefreshCw,
  FiAlertTriangle,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const MessagesManager = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await API.get('/contact/messages');

      const data = res.data?.data || res.data;
      if (Array.isArray(data)) {
        setMessages(data);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to load inquiries:', err);
      toast.error('Could not load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleToggleExpand = async (msg) => {
    const isExpanding = expandedId !== msg.id;
    setExpandedId(isExpanding ? msg.id : null);

    // If message is unread and expanding, mark as read
    if (isExpanding && (!msg.is_read || msg.is_read === 0)) {
      try {
        await API.put(`/contact/messages/${msg.id}/read`);
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, is_read: 1 } : m))
        );
      } catch (err) {
        console.error('Failed to mark message as read:', err);
      }
    }
  };

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    try {
      await API.put(`/contact/messages/${id}/read`);
      toast.success('Message marked as read.');
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_read: 1 } : m))
      );
    } catch (err) {
      console.error('Mark read error:', err);
      toast.error('Failed to update message status.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/contact/messages/${id}`);
      toast.success('Message deleted.');
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setDeleteConfirmId(null);
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      console.error('Delete message error:', err);
      toast.error('Failed to delete inquiry.');
    }
  };

  const unreadCount = messages.filter((m) => !m.is_read || m.is_read === 0).length;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#233554] pb-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-[#e6f1ff]">Client Inquiries &amp; Dispatches</h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#64ffda] text-[#020c1b]">
                {unreadCount} New
              </span>
            )}
          </div>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Review and manage direct transmissions sent through the public portfolio portal.
          </p>
        </div>

        <button
          onClick={fetchMessages}
          disabled={loading}
          className="p-2.5 rounded-lg bg-[#112240] border border-[#233554] text-[#8892b0] hover:text-[#64ffda] hover:border-[#64ffda] transition-all self-start sm:self-auto cursor-pointer"
          title="Refresh Messages"
        >
          <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#64ffda]' : ''}`} />
        </button>
      </div>

      {/* Messages List */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-3 border-[#233554] border-t-[#64ffda] rounded-full animate-spin" />
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-[#112240] p-12 text-center rounded-xl border border-[#233554]">
          <FiMail className="mx-auto text-4xl text-[#8892b0] mb-3 opacity-50" />
          <h3 className="text-base font-bold text-[#e6f1ff]">No inquiries received yet</h3>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            New contact submissions will be cataloged and flagged here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => {
            const isUnread = !msg.is_read || msg.is_read === 0;
            const isExpanded = expandedId === msg.id;

            return (
              <div
                key={msg.id}
                className={`rounded-xl border transition-all duration-200 overflow-hidden shadow-lg ${
                  isUnread
                    ? 'bg-[#112240] border-[#64ffda]/40 hover:border-[#64ffda]'
                    : 'bg-[#112240]/60 border-[#233554] hover:border-[#233554]/80'
                }`}
              >
                {/* Header row / summary bar */}
                <div
                  onClick={() => handleToggleExpand(msg)}
                  className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center space-x-3 overflow-hidden mr-4">
                    {/* Status dot */}
                    <span
                      className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                        isUnread ? 'bg-[#64ffda] animate-pulse' : 'bg-[#233554]'
                      }`}
                    />

                    <div className="truncate">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-sm truncate ${
                            isUnread ? 'font-bold text-[#e6f1ff]' : 'font-medium text-[#ccd6f6]'
                          }`}
                        >
                          {msg.name}
                        </span>
                        <span className="text-xs font-mono text-[#4fc3f7] hidden sm:inline">
                          &lt;{msg.email}&gt;
                        </span>
                      </div>
                      <p className="text-xs text-[#8892b0] truncate mt-0.5">
                        {msg.subject ? (
                          <span className="font-medium text-[#ccd6f6]">{msg.subject} &mdash; </span>
                        ) : null}
                        {msg.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 flex-shrink-0">
                    <span className="text-[11px] font-mono text-[#8892b0] hidden md:inline">
                      {msg.created_at ? msg.created_at.slice(0, 10) : 'Recent'}
                    </span>

                    {isUnread && (
                      <button
                        onClick={(e) => handleMarkRead(msg.id, e)}
                        className="p-1.5 rounded bg-[#0a192f] border border-[#233554] hover:border-[#64ffda] text-[#64ffda] text-xs font-mono transition-colors"
                        title="Mark as read"
                      >
                        <FiCheck className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteConfirmId(msg.id);
                      }}
                      className="p-1.5 rounded bg-[#0a192f] border border-red-500/30 text-red-400 hover:text-red-300 transition-colors"
                      title="Delete inquiry"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="text-[#8892b0]">
                      {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                    </div>
                  </div>
                </div>

                {/* Expanded full message view */}
                {isExpanded && (
                  <div className="p-6 bg-[#0a192f] border-t border-[#233554] space-y-4 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-3 border-b border-[#233554] text-xs font-mono">
                      <div>
                        <span className="text-[#8892b0] block text-[10px] uppercase">From:</span>
                        <span className="text-[#e6f1ff] font-bold">{msg.name}</span>
                      </div>
                      <div>
                        <span className="text-[#8892b0] block text-[10px] uppercase">Email:</span>
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-[#64ffda] hover:underline"
                        >
                          {msg.email}
                        </a>
                      </div>
                      <div>
                        <span className="text-[#8892b0] block text-[10px] uppercase">
                          Timestamp:
                        </span>
                        <span className="text-[#ccd6f6]">{msg.created_at || 'Just now'}</span>
                      </div>
                    </div>

                    {msg.subject && (
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#8892b0] block mb-1">
                          Subject:
                        </span>
                        <p className="text-sm font-semibold text-[#e6f1ff]">{msg.subject}</p>
                      </div>
                    )}

                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#8892b0] block mb-1">
                        Message Body:
                      </span>
                      <p className="text-sm text-[#ccd6f6] leading-relaxed whitespace-pre-line bg-[#112240] p-4 rounded-lg border border-[#233554]">
                        {msg.message}
                      </p>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <a
                        href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(
                          msg.subject || 'Portfolio Inquiry'
                        )}`}
                        className="px-4 py-2 rounded bg-[#4fc3f7] text-[#020c1b] font-bold text-xs font-mono hover:bg-[#64ffda] transition-all"
                      >
                        Reply via Email Client &rarr;
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020c1b]/80 backdrop-blur-sm">
          <div className="bg-[#112240] border border-red-500/40 rounded-xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-red-400">
              <FiAlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-bold text-base text-[#e6f1ff]">Delete Message</h3>
            </div>
            <p className="text-xs font-mono text-[#8892b0]">
              Are you sure you want to permanently remove this inquiry record?
            </p>
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded bg-[#0a192f] border border-[#233554] text-xs font-mono text-[#ccd6f6]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 rounded bg-red-500 text-white text-xs font-mono font-bold hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesManager;
