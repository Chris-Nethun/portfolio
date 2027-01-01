import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiLinkedin, FiGithub, FiSend, FiCheck, FiMapPin, FiPhone } from 'react-icons/fi';
import toast from 'react-hot-toast';
import API, { IS_STATIC_MODE } from '../utils/api';

const Contact = ({ profile }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const contactMessage =
    profile?.contact_message ||
    'Currently seeking internship opportunities in Data Analytics and Data Science. Feel free to reach out for internships, collaborations, project inquiries, or data science discussions!';

  const email = profile?.email || 'nethunathukorala@gmail.com';
  const phone = profile?.phone || '+94 78 660 9021';
  const location = profile?.location || 'Colombo, Western Province, Sri Lanka';
  const linkedin = profile?.linkedin || 'https://www.linkedin.com/in/chris-nethun';
  const github = profile?.github || 'https://github.com/Chris-Nethun';

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }

    setSubmitting(true);
    try {
      if (IS_STATIC_MODE) {
        const web3FormsKey = import.meta.env.VITE_WEB3FORMS_KEY;
        if (web3FormsKey) {
          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              access_key: web3FormsKey,
              name: formData.name,
              email: formData.email,
              subject: formData.subject || `Portfolio Inquiry from ${formData.name}`,
              message: formData.message,
            }),
          });
          const data = await res.json();
          if (data.success) {
            toast.success('Your message has been sent successfully! Thank you.');
            setSentSuccess(true);
            setFormData({ name: '', email: '', subject: '', message: '' });
          } else {
            toast.error(data.message || 'Failed to send message.');
          }
        } else {
          const subject = encodeURIComponent(
            formData.subject.trim() || `Portfolio Inquiry from ${formData.name.trim()}`
          );
          const body = encodeURIComponent(
            `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\n${formData.message.trim()}`
          );
          window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
          toast.success('Opening your email client to send your message.');
          setSentSuccess(true);
          setFormData({ name: '', email: '', subject: '', message: '' });
        }
        return;
      }

      const response = await API.post('/contact', formData);
      if (response.status === 200 || response.status === 201 || response.data?.success) {
        toast.success('Your message has been sent successfully! Thank you.');
        setSentSuccess(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        toast.error(response.data?.message || 'Failed to send message.');
      }
    } catch (error) {
      console.error('Contact submission error:', error);
      toast.error(error.response?.data?.message || 'Error transmitting your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 px-6 sm:px-10 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="flex items-center space-x-4 mb-14"
      >
        <span className="font-mono text-sm sm:text-base text-[#64ffda]">07.</span>
        <h2 className="text-2xl sm:text-4xl font-bold text-[#e6f1ff]">Get In Touch</h2>
        <div className="h-px bg-[#233554] flex-1 max-w-xs sm:max-w-md" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Side: Context & Direct Links */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554]">
            <h3 className="text-xl font-bold text-[#e6f1ff] mb-4">Let's Connect</h3>
            <p className="text-[#8892b0] text-sm sm:text-base leading-relaxed mb-6">
              {contactMessage}
            </p>

            <div className="space-y-4 pt-4 border-t border-[#233554] font-mono text-sm">
              <a
                href={`mailto:${email}`}
                className="flex items-center space-x-3 text-[#ccd6f6] hover:text-[#64ffda] transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#64ffda] group-hover:border-[#64ffda] transition-colors">
                  <FiMail className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-[11px] text-[#8892b0]">Direct Email</p>
                  <p className="truncate font-sans font-medium text-sm text-[#e6f1ff] group-hover:text-[#64ffda]">
                    {email}
                  </p>
                </div>
              </a>

              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="flex items-center space-x-3 text-[#ccd6f6] hover:text-[#64ffda] transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#64ffda] group-hover:border-[#64ffda] transition-colors">
                    <FiPhone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] text-[#8892b0]">Phone</p>
                    <p className="font-sans font-medium text-sm text-[#e6f1ff] group-hover:text-[#64ffda]">
                      {phone}
                    </p>
                  </div>
                </a>
              )}

              {location && (
                <div className="flex items-center space-x-3 text-[#ccd6f6]">
                  <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#4fc3f7]">
                    <FiMapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] text-[#8892b0]">Location</p>
                    <p className="font-sans font-medium text-sm text-[#e6f1ff]">{location}</p>
                  </div>
                </div>
              )}

              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 text-[#ccd6f6] hover:text-[#64ffda] transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#4fc3f7] group-hover:border-[#4fc3f7] transition-colors">
                  <FiLinkedin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] text-[#8892b0]">LinkedIn Network</p>
                  <p className="font-sans font-medium text-sm text-[#e6f1ff] group-hover:text-[#4fc3f7]">
                    Connect on LinkedIn
                  </p>
                </div>
              </a>

              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 text-[#ccd6f6] hover:text-[#64ffda] transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#0a192f] border border-[#233554] flex items-center justify-center text-[#64ffda] group-hover:border-[#64ffda] transition-colors">
                  <FiGithub className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] text-[#8892b0]">Open Source Repositories</p>
                  <p className="font-sans font-medium text-sm text-[#e6f1ff] group-hover:text-[#64ffda]">
                    Explore GitHub Profile
                  </p>
                </div>
              </a>
            </div>
          </div>
        </motion.div>

        {/* Right Side: Interactive Contact Form */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-7"
        >
          <div className="bg-[#112240] p-6 sm:p-8 rounded-xl border border-[#233554] shadow-2xl">
            <h3 className="text-xl font-bold text-[#e6f1ff] mb-6 flex items-center justify-between">
              <span>Send A Direct Dispatch</span>
              <span className="text-xs font-mono text-[#64ffda]">Response within 24h</span>
            </h3>

            {sentSuccess && (
              <div className="mb-6 p-4 rounded-lg bg-[#64ffda]/10 border border-[#64ffda]/30 text-[#64ffda] text-sm flex items-center space-x-2">
                <FiCheck className="w-5 h-5 flex-shrink-0" />
                <span>Message received! I will review your inquiry and reply promptly.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-mono text-[#ccd6f6] mb-2 uppercase">
                    Your Full Name <span className="text-[#64ffda]">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Jane Doe"
                    className="w-full px-4 py-3 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] placeholder-[#8892b0]/50 focus:outline-none focus:border-[#64ffda] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-[#ccd6f6] mb-2 uppercase">
                    Email Address <span className="text-[#64ffda]">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="jane@example.com"
                    className="w-full px-4 py-3 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] placeholder-[#8892b0]/50 focus:outline-none focus:border-[#64ffda] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-2 uppercase">
                  Subject Line
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Project Collaboration / Analytics Inquiry"
                  className="w-full px-4 py-3 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] placeholder-[#8892b0]/50 focus:outline-none focus:border-[#64ffda] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#ccd6f6] mb-2 uppercase">
                  Your Message <span className="text-[#64ffda]">*</span>
                </label>
                <textarea
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Share details regarding your analytical challenge or discussion topic..."
                  className="w-full px-4 py-3 bg-[#0a192f] border border-[#233554] rounded-lg text-sm text-[#ccd6f6] placeholder-[#8892b0]/50 focus:outline-none focus:border-[#64ffda] transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-semibold text-sm hover:bg-[#64ffda] transition-all duration-300 shadow-lg shadow-[#4fc3f7]/20 flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-[#020c1b] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Transmit Message</span>
                    <FiSend className="text-sm" />
                  </>
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
