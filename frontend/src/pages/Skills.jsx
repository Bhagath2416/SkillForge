import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Award, Plus, Trash2, Edit2, Check, X, ShieldAlert, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';

const COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Purple', hex: '#a855f7' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Orange', hex: '#f97316' },
];

const ICONS = ['award', 'code', 'music', 'book-open', 'languages', 'mic', 'heart', 'dribbble'];
const PROFICIENCIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState(COLORS[0].hex);
  const [icon, setIcon] = useState(ICONS[0]);
  const [proficiency, setProficiency] = useState(PROFICIENCIES[0]);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/skills');
      setSkills(res.data);
    } catch (err) {
      setError('Failed to fetch skills.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setCategory('');
    setColor(COLORS[0].hex);
    setIcon(ICONS[0]);
    setProficiency(PROFICIENCIES[0]);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEditClick = (skill) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setColor(skill.color);
    setIcon(skill.icon);
    setProficiency(skill.proficiency);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !category) {
      toast.error('Please fill in all required fields.');
      setError('Please fill in all required fields.');
      return;
    }

    try {
      if (editingId) {
        // Update Skill
        const res = await api.put(`/api/skills/${editingId}`, {
          name,
          category,
          color,
          icon,
          proficiency
        });
        setSkills(skills.map(s => (s.id === editingId ? res.data : s)));
        toast.success(`Skill "${name}" updated successfully!`);
      } else {
        // Create Skill
        const res = await api.post('/api/skills', {
          name,
          category,
          color,
          icon,
          proficiency
        });
        setSkills([res.data, ...skills]);
        toast.success(`Skill "${name}" forged successfully!`);
      }
      resetForm();
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Failed to save skill.';
      toast.error(errMsg);
      setError(errMsg);
    }
  };

  const handleDelete = async (id) => {
    const skillToDelete = skills.find(s => s.id === id);
    if (!window.confirm(`Are you sure you want to delete "${skillToDelete?.name || 'this skill'}"? All associated sessions and goals will be deleted.`)) {
      return;
    }

    try {
      await api.delete(`/api/skills/${id}`);
      setSkills(skills.filter(s => s.id !== id));
      toast.success('Skill deleted successfully.');
    } catch (err) {
      toast.error('Failed to delete skill.');
      setError('Failed to delete skill.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-darkBg text-white pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Skills Vault</h1>
            <p className="text-textMuted text-sm mt-1">Manage and forge your personal skill inventory.</p>
          </div>
          {!isFormOpen && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="mt-4 sm:mt-0 flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accentHover text-white shadow-lg shadow-accent/20 transition-all font-semibold text-sm"
            >
              <Plus size={18} />
              <span>Forge New Skill</span>
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center space-x-2.5">
            <ShieldAlert size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Skill form (Add/Edit) */}
        {isFormOpen && (
          <div className="mb-10 bg-darkSurface border border-borderDark/50 rounded-2xl p-6 shadow-xl max-w-2xl animate-float">
            <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
              <Sparkles size={18} className="text-accent" />
              <span>{editingId ? 'Modify Skill' : 'Forge New Skill'}</span>
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Skill Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. JavaScript, Painting, Running"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Category</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tech, Hobbies, Wellness"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Proficiency */}
                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Proficiency</label>
                  <select
                    value={proficiency}
                    onChange={(e) => setProficiency(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                  >
                    {PROFICIENCIES.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Icon Selection */}
                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Icon representation</label>
                  <select
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                  >
                    {ICONS.map(i => (
                      <option key={i} value={i}>{i}</option>
                    ))}
                  </select>
                </div>

                {/* Color Selection */}
                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Color Hex</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-10 h-10 border-0 bg-transparent rounded-lg cursor-pointer"
                    />
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>

              {/* Color Presets */}
              <div>
                <span className="block text-[10px] font-semibold text-textMuted uppercase tracking-wider mb-2">Preset Colors</span>
                <div className="flex space-x-2">
                  {COLORS.map(c => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setColor(c.hex)}
                      className={`w-6 h-6 rounded-full border transition-all ${color.toLowerCase() === c.hex.toLowerCase() ? 'border-white scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c.hex }}
                    ></button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-2">
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-accent hover:bg-accentHover text-white text-sm font-semibold transition-all"
                >
                  <Check size={16} />
                  <span>{editingId ? 'Save Changes' : 'Forge Skill'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-[#1e1e30] text-textMuted hover:text-white border border-borderDark text-sm font-semibold transition-all"
                >
                  <X size={16} />
                  <span>Cancel</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Skills Grid */}
        {skills.length === 0 ? (
          <div className="p-12 text-center bg-darkSurface rounded-3xl border border-borderDark/30 max-w-lg mx-auto">
            <Award size={64} className="mx-auto text-textMuted/45 mb-4" />
            <h3 className="font-extrabold text-xl mb-2">No Forged Skills</h3>
            <p className="text-sm text-textMuted">You don't have any skills configured. Add a skill to start logging your practice and tracking your progress.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {skills.map(skill => (
              <div
                key={skill.id}
                className="bg-darkSurface border border-borderDark/45 rounded-3xl p-6 shadow-lg flex flex-col justify-between hover:border-accent/40 transition-all group relative overflow-hidden"
              >
                {/* Visual back indicator */}
                <div
                  className="absolute top-0 right-0 w-32 h-32 rounded-full blur-[50px] opacity-15 pointer-events-none transform translate-x-10 -translate-y-10"
                  style={{ backgroundColor: skill.color }}
                ></div>

                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <span
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: skill.color }}
                      ></span>
                      <div>
                        <h3 className="font-extrabold text-lg text-white group-hover:text-accent transition-colors">{skill.name}</h3>
                        <span className="text-xs text-textMuted">{skill.category}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-[#1b1b2f] border border-borderDark/60 px-2 py-1 rounded-lg text-textMuted">
                      {skill.proficiency}
                    </span>
                  </div>

                  <div className="space-y-1 mt-6">
                    <div className="flex justify-between text-[10px] text-textMuted">
                      <span>Expertise Progress</span>
                      <span>
                        {skill.proficiency === 'BEGINNER' && '25%'}
                        {skill.proficiency === 'INTERMEDIATE' && '50%'}
                        {skill.proficiency === 'ADVANCED' && '75%'}
                        {skill.proficiency === 'EXPERT' && '100%'}
                      </span>
                    </div>
                    <div className="w-full bg-[#161626] h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-accent to-[#9d4edd] rounded-full"
                        style={{
                          width: 
                            skill.proficiency === 'BEGINNER' ? '25%' :
                            skill.proficiency === 'INTERMEDIATE' ? '50%' :
                            skill.proficiency === 'ADVANCED' ? '75%' : '100%'
                        }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-2 mt-6 pt-4 border-t border-borderDark/20 relative z-10">
                  <button
                    onClick={() => handleEditClick(skill)}
                    className="p-2 rounded-lg bg-[#1a1a2e] hover:bg-accent/25 hover:text-accent border border-borderDark text-textMuted transition-all text-xs"
                    title="Edit Skill"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(skill.id)}
                    className="p-2 rounded-lg bg-[#1a1a2e] hover:bg-red-500/10 hover:text-red-400 border border-borderDark text-textMuted transition-all text-xs"
                    title="Delete Skill"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Skills;
