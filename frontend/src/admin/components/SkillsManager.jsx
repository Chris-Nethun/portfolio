import React, { useState, useEffect } from 'react';
import {
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiCheck,
  FiX,
  FiCpu,
  FiFolderPlus,
  FiLayers,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const SkillsManager = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // New category state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  // Edit category state
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');

  // Add skill state per category
  const [activeAddCategoryId, setActiveAddCategoryId] = useState(null);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillProficiency, setNewSkillProficiency] = useState(85);

  // Edit skill inline state
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [editingSkillName, setEditingSkillName] = useState('');
  const [editingSkillProficiency, setEditingSkillProficiency] = useState(80);

  const fetchSkillsData = async () => {
    setLoading(true);
    try {
      const res = await API.get('/skills');
      const raw = res.data?.data || res.data;
      if (Array.isArray(raw)) {
        if (raw.length > 0 && raw[0].skills) {
          setCategories(raw);
        } else if (raw.length > 0 && (raw[0].category_id || raw[0].category_name)) {
          // Group flat
          const grouped = {};
          raw.forEach((s) => {
            const catId = s.category_id || 1;
            const catName = s.category_name || `Category ${catId}`;
            if (!grouped[catId]) {
              grouped[catId] = { id: catId, name: catName, skills: [] };
            }
            grouped[catId].skills.push(s);
          });
          setCategories(Object.values(grouped));
        } else {
          setCategories(raw);
        }
      }
    } catch (err) {
      console.error('Failed to load skills:', err);
      toast.error('Could not load skills catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkillsData();
  }, []);

  // Category Actions
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setAddingCategory(true);
    try {
      const res = await API.post('/skills/categories', { name: newCategoryName.trim() });
      toast.success('Category created!');
      setNewCategoryName('');
      fetchSkillsData();
    } catch (err) {
      console.error('Error creating category:', err);
      toast.error(err.response?.data?.message || 'Failed to create category.');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleUpdateCategory = async (catId) => {
    if (!editingCategoryName.trim()) return;
    try {
      await API.put(`/skills/categories/${catId}`, { name: editingCategoryName.trim() });
      toast.success('Category name updated!');
      setEditingCategoryId(null);
      fetchSkillsData();
    } catch (err) {
      console.error('Error updating category:', err);
      toast.error(err.response?.data?.message || 'Failed to update category.');
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm('Delete this category and all its skills?')) return;
    try {
      await API.delete(`/skills/categories/${catId}`);
      toast.success('Category removed.');
      setCategories((prev) => prev.filter((c) => c.id !== catId));
    } catch (err) {
      console.error('Error deleting category:', err);
      toast.error(err.response?.data?.message || 'Failed to delete category.');
    }
  };

  // Skill Actions
  const handleAddSkill = async (categoryId) => {
    if (!newSkillName.trim()) {
      toast.error('Skill name is required.');
      return;
    }
    try {
      await API.post('/skills', {
        category_id: categoryId,
        name: newSkillName.trim(),
        proficiency: Number(newSkillProficiency),
      });
      toast.success(`Skill "${newSkillName}" added!`);
      setNewSkillName('');
      setNewSkillProficiency(85);
      setActiveAddCategoryId(null);
      fetchSkillsData();
    } catch (err) {
      console.error('Error adding skill:', err);
      toast.error(err.response?.data?.message || 'Failed to add skill.');
    }
  };

  const handleUpdateSkill = async (skillId) => {
    if (!editingSkillName.trim()) return;
    try {
      await API.put(`/skills/${skillId}`, {
        name: editingSkillName.trim(),
        proficiency: Number(editingSkillProficiency),
      });
      toast.success('Skill updated!');
      setEditingSkillId(null);
      fetchSkillsData();
    } catch (err) {
      console.error('Error updating skill:', err);
      toast.error(err.response?.data?.message || 'Failed to update skill.');
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (!window.confirm('Remove this skill?')) return;
    try {
      await API.delete(`/skills/${skillId}`);
      toast.success('Skill deleted.');
      fetchSkillsData();
    } catch (err) {
      console.error('Error deleting skill:', err);
      toast.error(err.response?.data?.message || 'Failed to delete skill.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Title */}
      <div className="border-b border-[#233554] pb-4">
        <h1 className="text-2xl font-bold text-[#e6f1ff]">Skills &amp; Capabilities Manager</h1>
        <p className="text-xs font-mono text-[#8892b0] mt-1">
          Organize categories and fine-tune your technical proficiency indicators.
        </p>
      </div>

      {/* Add New Category Form */}
      <form
        onSubmit={handleAddCategory}
        className="bg-[#112240] p-4 sm:p-5 rounded-xl border border-[#233554] flex flex-col sm:flex-row items-center gap-3"
      >
        <div className="flex items-center space-x-2 text-[#64ffda] text-xs font-mono uppercase tracking-wider flex-shrink-0">
          <FiFolderPlus className="w-4 h-4" />
          <span>New Category:</span>
        </div>
        <input
          type="text"
          required
          placeholder="e.g. Cloud &amp; DevOps Engineering"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          className="flex-1 w-full px-3.5 py-2 bg-[#0a192f] border border-[#233554] rounded-lg text-xs font-mono text-[#ccd6f6] focus:outline-none focus:border-[#64ffda]"
        />
        <button
          type="submit"
          disabled={addingCategory}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[#4fc3f7] text-[#020c1b] font-mono text-xs font-bold hover:bg-[#64ffda] transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
        >
          <FiPlus />
          <span>Add Category</span>
        </button>
      </form>

      {/* Categories & Skills Cards */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-3 border-[#233554] border-t-[#64ffda] rounded-full animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-[#112240] p-12 text-center rounded-xl border border-[#233554]">
          <FiCpu className="mx-auto text-4xl text-[#8892b0] mb-3 opacity-50" />
          <h3 className="text-base font-bold text-[#e6f1ff]">No skill categories created</h3>
          <p className="text-xs font-mono text-[#8892b0] mt-1">
            Add a category above to start cataloging your technical strengths.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {categories.map((cat) => (
            <div
              key={cat.id || cat.name}
              className="bg-[#112240] rounded-xl border border-[#233554] p-6 space-y-4 shadow-lg"
            >
              {/* Category Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#233554]">
                {editingCategoryId === cat.id ? (
                  <div className="flex items-center space-x-2 flex-1 max-w-md">
                    <input
                      type="text"
                      value={editingCategoryName}
                      onChange={(e) => setEditingCategoryName(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-[#0a192f] border border-[#64ffda] rounded text-xs font-mono text-[#e6f1ff]"
                    />
                    <button
                      onClick={() => handleUpdateCategory(cat.id)}
                      className="p-1.5 bg-[#64ffda] text-[#020c1b] rounded"
                      title="Save"
                    >
                      <FiCheck className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingCategoryId(null)}
                      className="p-1.5 bg-[#233554] text-[#ccd6f6] rounded"
                      title="Cancel"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <FiLayers className="text-[#64ffda]" />
                    <h2 className="text-base font-bold text-[#e6f1ff]">{cat.name}</h2>
                    <span className="text-[11px] font-mono text-[#8892b0]">
                      ({(cat.skills || []).length} skills)
                    </span>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setEditingCategoryId(cat.id);
                      setEditingCategoryName(cat.name);
                    }}
                    className="p-1.5 rounded bg-[#0a192f] border border-[#233554] text-[#8892b0] hover:text-[#64ffda] transition-colors"
                    title="Rename category"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-1.5 rounded bg-[#0a192f] border border-red-500/30 text-red-400 hover:text-red-300 transition-colors"
                    title="Delete category"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setActiveAddCategoryId(activeAddCategoryId === cat.id ? null : cat.id);
                      setNewSkillName('');
                      setNewSkillProficiency(85);
                    }}
                    className="px-3 py-1.5 rounded bg-[#64ffda]/10 border border-[#64ffda]/30 text-[#64ffda] hover:bg-[#64ffda] hover:text-[#020c1b] text-xs font-mono font-bold transition-all flex items-center space-x-1"
                  >
                    <FiPlus className="text-xs" />
                    <span>Add Skill</span>
                  </button>
                </div>
              </div>

              {/* Inline Add Skill Subform */}
              {activeAddCategoryId === cat.id && (
                <div className="p-4 bg-[#0a192f] rounded-lg border border-[#64ffda]/40 flex flex-col md:flex-row items-center gap-4 animate-in fade-in duration-200">
                  <div className="w-full md:w-5/12">
                    <label className="block text-[10px] font-mono text-[#8892b0] mb-1 uppercase">
                      Skill Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Scikit-learn"
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#112240] border border-[#233554] rounded text-xs font-mono text-[#ccd6f6] focus:border-[#64ffda]"
                    />
                  </div>

                  <div className="w-full md:w-5/12">
                    <div className="flex justify-between text-[10px] font-mono text-[#8892b0] mb-1">
                      <span>Proficiency</span>
                      <span className="text-[#64ffda]">{newSkillProficiency}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={newSkillProficiency}
                      onChange={(e) => setNewSkillProficiency(e.target.value)}
                      className="w-full accent-[#64ffda] cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center space-x-2 self-end md:self-center pt-2 md:pt-4">
                    <button
                      onClick={() => handleAddSkill(cat.id)}
                      className="px-3 py-1.5 bg-[#64ffda] text-[#020c1b] rounded text-xs font-mono font-bold hover:bg-[#4fc3f7] transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setActiveAddCategoryId(null)}
                      className="px-3 py-1.5 bg-[#233554] text-[#ccd6f6] rounded text-xs font-mono hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Skills List inside Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {(cat.skills || []).map((skill) => (
                  <div
                    key={skill.id || skill.name}
                    className="p-3 bg-[#0a192f] border border-[#233554] rounded-lg flex items-center justify-between group hover:border-[#64ffda]/30 transition-all"
                  >
                    {editingSkillId === skill.id ? (
                      <div className="w-full space-y-2">
                        <input
                          type="text"
                          value={editingSkillName}
                          onChange={(e) => setEditingSkillName(e.target.value)}
                          className="w-full px-2 py-1 bg-[#112240] border border-[#64ffda] rounded text-xs font-mono text-[#ccd6f6]"
                        />
                        <div className="flex items-center space-x-2">
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={editingSkillProficiency}
                            onChange={(e) => setEditingSkillProficiency(e.target.value)}
                            className="flex-1 accent-[#64ffda]"
                          />
                          <span className="text-xs font-mono text-[#64ffda]">
                            {editingSkillProficiency}%
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 justify-end">
                          <button
                            onClick={() => handleUpdateSkill(skill.id)}
                            className="p-1 bg-[#64ffda] text-[#020c1b] rounded"
                          >
                            <FiCheck className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingSkillId(null)}
                            className="p-1 bg-[#233554] text-[#ccd6f6] rounded"
                          >
                            <FiX className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex-1 mr-4">
                          <div className="flex justify-between items-center text-xs font-mono mb-1">
                            <span className="text-[#ccd6f6] font-medium">{skill.name}</span>
                            <span className="text-[#64ffda]">{skill.proficiency || 80}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#112240] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#4fc3f7] to-[#64ffda] rounded-full"
                              style={{ width: `${skill.proficiency || 80}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center space-x-1 opacity-70 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              setEditingSkillId(skill.id);
                              setEditingSkillName(skill.name);
                              setEditingSkillProficiency(skill.proficiency || 80);
                            }}
                            className="p-1.5 text-[#8892b0] hover:text-[#64ffda]"
                            title="Edit skill"
                          >
                            <FiEdit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSkill(skill.id)}
                            className="p-1.5 text-red-400 hover:text-red-300"
                            title="Delete skill"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillsManager;
