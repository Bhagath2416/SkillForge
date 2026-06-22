import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { 
  Target, Plus, Trash2, Edit2, ShieldAlert, Sparkles, Check, 
  X, Calendar, CheckSquare, Square, Award, AlertCircle, Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SkeletonCardGrid, SkeletonStats } from '../components/SkeletonLoader';
import { toast } from 'react-hot-toast';

const PROFICIENCIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

const PROFICIENCY_VALUES = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4
};

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [selectedSkill, setSelectedSkill] = useState('');
  const [targetLevel, setTargetLevel] = useState(PROFICIENCIES[0]);
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split('T')[0]);
  const [achieved, setAchieved] = useState(false);

  // Filter State
  const [filterStatus, setFilterStatus] = useState('ALL'); // ALL, ACTIVE, ACHIEVED, OVERDUE

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [goalsRes, skillsRes] = await Promise.all([
        api.get('/api/goals'),
        api.get('/api/skills')
      ]);
      setGoals(goalsRes.data);
      setSkills(skillsRes.data);
      if (skillsRes.data.length > 0) {
        setSelectedSkill(skillsRes.data[0].id);
      }
    } catch (err) {
      setError('Failed to fetch milestones.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedSkill(skills.length > 0 ? skills[0].id : '');
    setTargetLevel(PROFICIENCIES[0]);
    setTargetDate(new Date().toISOString().split('T')[0]);
    setAchieved(false);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEditClick = (goal) => {
    setEditingId(goal.id);
    setSelectedSkill(goal.skillId);
    setTargetLevel(goal.targetLevel);
    setTargetDate(new Date(goal.targetDate).toISOString().split('T')[0]);
    setAchieved(goal.achieved);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedSkill || !targetLevel || !targetDate) {
      toast.error('Skill, target level, and target date are required.');
      setError('Skill, target level, and target date are required.');
      return;
    }

    try {
      const payload = {
        skillId: selectedSkill,
        targetLevel,
        targetDate: new Date(targetDate).toISOString(),
        achieved
      };

      if (editingId) {
        const res = await api.put(`/api/goals/${editingId}`, payload);
        setGoals(goals.map(g => (g.id === editingId ? res.data : g)));
        toast.success('Milestone goal updated successfully!');
      } else {
        const res = await api.post('/api/goals', payload);
        setGoals([...goals, res.data]);
        toast.success('Milestone goal created successfully!');
      }
      resetForm();
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Failed to save milestone.';
      toast.error(errMsg);
      setError(errMsg);
    }
  };

  const handleToggleAchieved = async (goal) => {
    try {
      const nextAchieved = !goal.achieved;
      const res = await api.put(`/api/goals/${goal.id}`, {
        achieved: nextAchieved
      });
      setGoals(goals.map(g => (g.id === goal.id ? res.data : g)));
      if (nextAchieved) {
        toast.success('🎉 Milestone achieved! Excellent job!');
      } else {
        toast.success('Milestone moved back to active.');
      }
    } catch (err) {
      toast.error('Failed to update milestone status.');
      setError('Failed to update milestone status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this milestone goal?')) {
      return;
    }

    try {
      await api.delete(`/api/goals/${id}`);
      setGoals(goals.filter(g => g.id !== id));
      toast.success('Milestone deleted successfully.');
    } catch (err) {
      toast.error('Failed to delete milestone.');
      setError('Failed to delete milestone.');
    }
  };

  // --- Helper Calculations ---
  
  const getDaysRemaining = (targetDateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDateStr);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const checkIsOverdue = (goal) => {
    return !goal.achieved && getDaysRemaining(goal.targetDate) < 0;
  };

  // Filter main goals list
  const getFilteredGoals = () => {
    return goals.filter(goal => {
      const isOverdue = checkIsOverdue(goal);
      if (filterStatus === 'ACTIVE') return !goal.achieved;
      if (filterStatus === 'ACHIEVED') return goal.achieved;
      if (filterStatus === 'OVERDUE') return isOverdue;
      return true;
    });
  };

  // Dedicated Achieved goals for bottom display
  const achievedGoals = goals.filter(g => g.achieved);
  const activeAndOverdueGoals = goals.filter(g => !g.achieved);

  const filteredGoals = getFilteredGoals();

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg text-white pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <SkeletonStats />
          <SkeletonCardGrid />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-darkBg text-white pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white flex items-center space-x-2">
              <Target className="text-accent" />
              <span>Target Milestones</span>
            </h1>
            <p className="text-textMuted text-sm mt-1">Set, track, and forge expertise goals for your skills.</p>
          </div>
          {skills.length > 0 && !isFormOpen && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="self-start sm:self-center flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accentHover text-white shadow-lg shadow-accent/20 transition-all font-semibold text-sm"
            >
              <Plus size={18} />
              <span>Establish Milestone</span>
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center space-x-2.5">
            <ShieldAlert size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Missing Skills Warning */}
        {skills.length === 0 && (
          <div className="mb-8 p-6 bg-accent/5 border border-accent/20 rounded-2xl text-center max-w-xl mx-auto animate-float">
            <ShieldAlert size={36} className="mx-auto text-accent mb-3 animate-pulse-slow" />
            <h3 className="font-bold text-lg mb-1">Add a Skill First</h3>
            <p className="text-sm text-textMuted mb-4">You need to have at least one configured skill in your Skill Vault before defining milestone targets.</p>
            <Link to="/skills" className="inline-block px-5 py-2.5 bg-accent hover:bg-accentHover text-white font-semibold rounded-xl text-sm transition-all shadow-md">
              Go to Skills Vault
            </Link>
          </div>
        )}

        {/* Add/Edit Goal Form */}
        {isFormOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 glass-panel rounded-2xl p-6 shadow-xl max-w-2xl"
          >
            <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
              <Sparkles size={18} className="text-accent" />
              <span>{editingId ? 'Modify Milestone Goal' : 'Forge Milestone Goal'}</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Select Skill</label>
                  <select
                    value={selectedSkill}
                    onChange={(e) => setSelectedSkill(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                  >
                    {skills.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Target Proficiency</label>
                  <select
                    value={targetLevel}
                    onChange={(e) => setTargetLevel(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                  >
                    {PROFICIENCIES.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Target Date</label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              {editingId && (
                <div className="flex items-center space-x-2.5 py-1">
                  <input
                    type="checkbox"
                    id="achieved"
                    checked={achieved}
                    onChange={(e) => setAchieved(e.target.checked)}
                    className="rounded text-accent focus:ring-accent w-4.5 h-4.5 bg-darkBg/60 border-borderDark"
                  />
                  <label htmlFor="achieved" className="text-sm text-textMuted select-none">Mark goal as achieved</label>
                </div>
              )}

              <div className="flex space-x-3 pt-2">
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-accent hover:bg-accentHover text-white text-sm font-semibold transition-all"
                >
                  <Check size={16} />
                  <span>{editingId ? 'Save Milestones' : 'Forge Milestone'}</span>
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
          </motion.div>
        )}

        {/* Goals List Content */}
        {skills.length > 0 && (
          <div className="space-y-8">

            {/* Filter Tabs */}
            <div className="flex border-b border-borderDark/40 max-w-md">
              {['ALL', 'ACTIVE', 'ACHIEVED', 'OVERDUE'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all ${
                    filterStatus === status
                      ? 'border-accent text-accent'
                      : 'border-transparent text-textMuted hover:text-white'
                  }`}
                >
                  {status.toLowerCase()}
                </button>
              ))}
            </div>

            {filteredGoals.length === 0 ? (
              <div className="p-12 text-center glass-panel rounded-3xl text-textMuted text-sm max-w-md mx-auto">
                No milestone goals match the active filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredGoals.map(goal => {
                  const isOverdue = checkIsOverdue(goal);
                  const daysLeft = getDaysRemaining(goal.targetDate);
                  
                  // Progress calculation
                  const currentVal = PROFICIENCY_VALUES[goal.skill?.proficiency] || 1;
                  const targetVal = PROFICIENCY_VALUES[goal.targetLevel] || 1;
                  const progressPct = goal.achieved ? 100 : Math.min(100, Math.round((currentVal / targetVal) * 100));

                  return (
                    <div
                      key={goal.id}
                      className={`p-6 rounded-3xl border shadow-lg flex flex-col justify-between transition-all group glass-panel ${
                        goal.achieved
                          ? 'border-green-500/25 bg-green-500/5 hover:border-green-500/40 shadow-green-500/5'
                          : isOverdue
                          ? 'border-red-500/35 bg-red-500/5 hover:border-red-500/50 shadow-red-500/5'
                          : 'border-borderDark/45 hover:border-accent/40 shadow-black/25'
                      }`}
                    >
                      <div>
                        {/* Header Details */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => handleToggleAchieved(goal)}
                              className={`p-1.5 rounded-lg transition-colors border ${
                                goal.achieved
                                  ? 'bg-green-500/20 border-green-500/40 text-green-400'
                                  : 'bg-[#1b1b2f] border-borderDark text-textMuted hover:text-white'
                              }`}
                              title={goal.achieved ? "Mark Active" : "Mark Achieved"}
                            >
                              {goal.achieved ? <CheckSquare size={18} /> : <Square size={18} />}
                            </button>
                            <div>
                              <h3 className={`font-extrabold text-base text-white group-hover:text-accent transition-colors ${goal.achieved ? 'line-through opacity-70' : ''}`}>
                                {goal.skill?.name || 'Skill Goal'}
                              </h3>
                              <span className="text-xs text-textMuted">{goal.skill?.category || 'Category'}</span>
                            </div>
                          </div>

                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${
                            goal.achieved
                              ? 'bg-green-500/10 border-green-500/20 text-green-400'
                              : isOverdue
                              ? 'bg-red-500/10 border-red-500/20 text-red-400'
                              : 'bg-accent/10 border-accent/20 text-accent'
                          }`}>
                            Target: {goal.targetLevel}
                          </span>
                        </div>

                        {/* Progression indices */}
                        <div className="flex items-center justify-between text-xs text-textMuted mb-4">
                          <div className="flex items-center space-x-1">
                            <span className="font-semibold text-white">{goal.skill?.proficiency || 'BEGINNER'}</span>
                            <span>➔</span>
                            <span className="font-semibold text-accent">{goal.targetLevel}</span>
                          </div>
                          <span>{progressPct}% matching</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-[#161626] h-2 rounded-full overflow-hidden mb-6">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              goal.achieved ? 'bg-green-400' : isOverdue ? 'bg-red-400' : 'bg-gradient-to-r from-accent to-[#9d4edd]'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          ></div>
                        </div>

                        {/* Date / Countdown */}
                        <div className="flex items-center justify-between text-xs border-t border-borderDark/25 pt-4">
                          <div className="flex items-center space-x-1.5 text-textMuted">
                            <Calendar size={14} />
                            <span>By {new Date(goal.targetDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                          
                          {goal.achieved ? (
                            <span className="text-green-400 font-bold flex items-center space-x-1">
                              <Award size={14} />
                              <span>Achieved!</span>
                            </span>
                          ) : isOverdue ? (
                            <span className="text-red-400 font-bold flex items-center space-x-1">
                              <AlertCircle size={14} />
                              <span>Overdue by {Math.abs(daysLeft)} {Math.abs(daysLeft) === 1 ? 'day' : 'days'}!</span>
                            </span>
                          ) : (
                            <span className="text-accent font-bold flex items-center space-x-1">
                              <Clock size={14} />
                              <span>{daysLeft === 0 ? 'Due today!' : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Edit / Delete footer */}
                      <div className="flex items-center justify-end space-x-2 mt-6 pt-3 border-t border-borderDark/15">
                        <button
                          onClick={() => handleEditClick(goal)}
                          className="p-1.5 rounded-lg bg-[#1a1a2e] border border-borderDark hover:text-accent hover:border-accent/40 text-textMuted transition-all text-xs"
                          title="Edit Goal"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(goal.id)}
                          className="p-1.5 rounded-lg bg-[#1a1a2e] border border-borderDark hover:text-red-400 hover:border-red-500/20 text-textMuted transition-all text-xs"
                          title="Delete Goal"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

            {/* Celebration badging section at bottom */}
            {achievedGoals.length > 0 && filterStatus !== 'ACHIEVED' && (
              <div className="border-t border-borderDark/30 pt-10 mt-12">
                <div className="flex items-center space-x-2.5 mb-6">
                  <Award className="text-yellow-500 animate-bounce" size={24} />
                  <h2 className="text-xl font-bold text-white">Achieved Milestones Vault</h2>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {achievedGoals.map(goal => (
                    <div 
                      key={goal.id} 
                      className="p-5 glass-panel border-green-500/20 bg-green-500/5 rounded-2xl flex items-center space-x-4 shadow shadow-green-500/5"
                    >
                      <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                        <Award size={24} />
                      </div>
                      <div className="flex-grow min-w-0">
                        <h4 className="font-extrabold text-sm text-white truncate">{goal.skill?.name || 'Skill Goal'}</h4>
                        <span className="text-[10px] text-green-400 font-semibold uppercase tracking-wider block">Rank: {goal.targetLevel}</span>
                        <span className="text-[9px] text-textMuted block mt-0.5">
                          Achieved on {new Date(goal.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};

export default Goals;
