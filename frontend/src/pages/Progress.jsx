import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { 
  Calendar, Clock, Plus, Trash2, Edit2, ShieldAlert, 
  Sparkles, Filter, Check, X, Flame, BarChart2, TrendingUp, AlertTriangle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SkeletonTable, SkeletonStats } from '../components/SkeletonLoader';
import { toast } from 'react-hot-toast';

const Progress = () => {
  const [sessions, setSessions] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [selectedSkill, setSelectedSkill] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Filter State
  const [filterSkill, setFilterSkill] = useState('ALL');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sessionsRes, skillsRes] = await Promise.all([
        api.get('/api/sessions'),
        api.get('/api/skills')
      ]);
      setSessions(sessionsRes.data);
      setSkills(skillsRes.data);
      if (skillsRes.data.length > 0) {
        setSelectedSkill(skillsRes.data[0].id);
      }
    } catch (err) {
      setError('Failed to fetch practice details.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedSkill(skills.length > 0 ? skills[0].id : '');
    setDuration('');
    setNotes('');
    setDate(new Date().toISOString().split('T')[0]);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleEditClick = (session) => {
    setEditingId(session.id);
    setSelectedSkill(session.skillId);
    setDuration(session.duration.toString());
    setNotes(session.notes || '');
    setDate(new Date(session.date).toISOString().split('T')[0]);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedSkill || !duration || !date) {
      toast.error('Skill, duration, and date are required.');
      setError('Skill, duration, and date are required.');
      return;
    }

    try {
      const payload = {
        skillId: selectedSkill,
        duration: parseInt(duration, 10),
        notes,
        date: new Date(date).toISOString()
      };

      if (editingId) {
        const res = await api.put(`/api/sessions/${editingId}`, payload);
        setSessions(sessions.map(s => (s.id === editingId ? res.data : s)));
        toast.success('Practice session updated successfully!');
      } else {
        const res = await api.post('/api/sessions', payload);
        setSessions([res.data, ...sessions]);
        toast.success('Practice session logged successfully!');
      }
      resetForm();
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Failed to save practice log.';
      toast.error(errMsg);
      setError(errMsg);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this practice log?')) {
      return;
    }

    try {
      await api.delete(`/api/sessions/${id}`);
      setSessions(sessions.filter(s => s.id !== id));
      toast.success('Practice log deleted successfully.');
    } catch (err) {
      toast.error('Failed to delete practice log.');
      setError('Failed to delete practice log.');
    }
  };

  // --- Calculations ---

  // 1. Streak Calculation (Consecutive days with at least one session)
  const getStreak = () => {
    if (sessions.length === 0) return 0;

    const uniqueDates = new Set(
      sessions.map(s => new Date(s.date).toISOString().split('T')[0])
    );

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // If no session today or yesterday, streak is broken
    if (!uniqueDates.has(todayStr) && !uniqueDates.has(yesterdayStr)) {
      return 0;
    }

    let streak = 0;
    let checkDate = uniqueDates.has(todayStr) ? new Date() : yesterday;

    while (true) {
      const checkStr = checkDate.toISOString().split('T')[0];
      if (uniqueDates.has(checkStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  };

  // 2. Weekly Comparison (Last 7 Days vs Previous 7 Days)
  const getWeeklyComparison = () => {
    const now = new Date();
    
    // Start of this week (last 7 days including today)
    const startOfThisWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    // Start of last week (7 days prior)
    const startOfLastWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13);
    
    let thisWeekMins = 0;
    let lastWeekMins = 0;
    
    sessions.forEach(s => {
      const sDate = new Date(s.date);
      if (sDate >= startOfThisWeek) {
        thisWeekMins += s.duration;
      } else if (sDate >= startOfLastWeek && sDate < startOfThisWeek) {
        lastWeekMins += s.duration;
      }
    });
    
    const thisWeekHours = (thisWeekMins / 60).toFixed(1);
    const lastWeekHours = (lastWeekMins / 60).toFixed(1);
    const diff = (thisWeekHours - lastWeekHours).toFixed(1);
    
    return {
      thisWeekHours,
      lastWeekHours,
      diff: Math.abs(diff).toFixed(1),
      isIncrease: parseFloat(diff) >= 0
    };
  };

  const filteredSessions = filterSkill === 'ALL'
    ? sessions
    : sessions.filter(s => s.skillId === filterSkill);

  const totalMinutes = filteredSessions.reduce((acc, curr) => acc + curr.duration, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const currentStreak = getStreak();
  const weeklyComp = getWeeklyComparison();

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg text-white pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <SkeletonStats />
          <SkeletonTable />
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
              <Calendar className="text-accent" />
              <span>Practice Logs</span>
            </h1>
            <p className="text-textMuted text-sm mt-1">Record and analyze your deliberate practice schedules.</p>
          </div>
          {skills.length > 0 && !isFormOpen && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="self-start sm:self-center flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accentHover text-white shadow-lg shadow-accent/20 transition-all font-semibold text-sm"
            >
              <Plus size={18} />
              <span>Log Practice Session</span>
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
            <AlertTriangle size={36} className="mx-auto text-accent mb-3 animate-pulse-slow" />
            <h3 className="font-bold text-lg mb-1">Create a Skill First</h3>
            <p className="text-sm text-textMuted mb-4">You need to have at least one active skill created in your Skill Vault before you can log custom practice sessions.</p>
            <Link to="/skills" className="inline-block px-5 py-2.5 bg-accent hover:bg-accentHover text-white font-semibold rounded-xl text-sm transition-all shadow-md">
              Go to Skills Vault
            </Link>
          </div>
        )}

        {/* Log Session Form */}
        {isFormOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 glass-panel rounded-2xl p-6 shadow-xl max-w-2xl"
          >
            <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
              <Sparkles size={18} className="text-accent" />
              <span>{editingId ? 'Modify Session Details' : 'Record New Session'}</span>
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
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Duration (mins)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 45"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white placeholder-textMuted/45 focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Notes (What did you practice/learn?)</label>
                <textarea
                  placeholder="Isolate your errors. What blocks did you hit? Next steps..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white placeholder-textMuted/45 focus:outline-none focus:border-accent resize-none"
                ></textarea>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-accent hover:bg-accentHover text-white text-sm font-semibold transition-all"
                >
                  <Check size={16} />
                  <span>{editingId ? 'Save Logs' : 'Log Session'}</span>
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

        {/* Sessions Content */}
        {skills.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Sessions Table/List */}
            <div className="lg:col-span-2 space-y-4">
              
              {/* Filter Module */}
              <div className="flex items-center space-x-3 glass-panel p-4 rounded-2xl shadow-md">
                <Filter size={18} className="text-textMuted" />
                <span className="text-xs text-textMuted uppercase font-bold tracking-wider">Filter Skill:</span>
                <select
                  value={filterSkill}
                  onChange={(e) => setFilterSkill(e.target.value)}
                  className="bg-darkBg/50 border border-borderDark text-sm text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-accent"
                >
                  <option value="ALL">All Skills</option>
                  {skills.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {filteredSessions.length === 0 ? (
                <div className="p-8 text-center glass-panel rounded-2xl text-textMuted text-sm">
                  No practice logs match the criteria.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSessions.map(session => (
                    <div
                      key={session.id}
                      className="p-5 glass-panel rounded-2xl shadow-md flex flex-col justify-between hover:border-accent/30 transition-all group"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-borderDark/30 pb-3 mb-3">
                        <div className="flex items-center space-x-3">
                          <span
                            className="w-3 h-3 rounded-full flex-shrink-0"
                            style={{ backgroundColor: session.skill?.color }}
                          ></span>
                          <h4 className="font-extrabold text-white text-base group-hover:text-accent transition-colors">{session.skill?.name || 'Skill'}</h4>
                          <span className="text-[10px] font-bold text-textMuted bg-[#1b1b2f] border border-borderDark/60 px-2 py-0.5 rounded-lg">
                            {session.skill?.category}
                          </span>
                        </div>
                        <span className="text-xs text-textMuted flex items-center space-x-1.5">
                          <Calendar size={14} />
                          <span>{new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </span>
                      </div>

                      <div className="flex-grow">
                        <p className="text-sm text-textMuted leading-relaxed">{session.notes || 'No practice details logged.'}</p>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-borderDark/25">
                        <div className="flex items-center text-xs text-accent font-semibold space-x-1.5">
                          <Clock size={14} />
                          <span>Duration: {session.duration} minutes</span>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditClick(session)}
                            className="p-1.5 rounded-lg bg-[#19192b] border border-borderDark hover:text-accent hover:border-accent/40 text-textMuted transition-all"
                            title="Edit"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(session.id)}
                            className="p-1.5 rounded-lg bg-[#19192b] border border-borderDark hover:text-red-400 hover:border-red-500/20 text-textMuted transition-all"
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar practice metrics */}
            <div className="space-y-6 lg:sticky lg:top-24">
              
              {/* Streak Card */}
              <div className="p-6 glass-panel rounded-2xl shadow-lg relative overflow-hidden flex items-center space-x-4">
                <div className="p-3.5 bg-orange-500/10 text-orange-500 rounded-2xl">
                  <Flame size={28} className={currentStreak > 0 ? "animate-pulse" : ""} />
                </div>
                <div>
                  <span className="text-xs text-textMuted font-bold uppercase tracking-wider block">Current Streak</span>
                  <span className="text-2xl font-extrabold">{currentStreak} {currentStreak === 1 ? 'Day' : 'Days'}</span>
                  <span className="text-[10px] text-textMuted block mt-0.5">Keep logging practice daily!</span>
                </div>
              </div>

              {/* Weekly Comparison Card */}
              <div className="p-6 glass-panel rounded-2xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-sm text-white flex items-center space-x-2">
                    <BarChart2 size={16} className="text-accent" />
                    <span>Weekly Comparison</span>
                  </h3>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-borderDark/20 pb-3">
                    <div>
                      <span className="text-[10px] text-textMuted font-bold uppercase tracking-wider">This Week</span>
                      <p className="text-xl font-extrabold">{weeklyComp.thisWeekHours} hrs</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-textMuted font-bold uppercase tracking-wider">Last Week</span>
                      <p className="text-xl font-extrabold text-textMuted">{weeklyComp.lastWeekHours} hrs</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className={`p-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 ${
                      weeklyComp.isIncrease ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      <TrendingUp size={14} className={weeklyComp.isIncrease ? "" : "transform rotate-180"} />
                      <span>{weeklyComp.diff} hrs</span>
                    </div>
                    <span className="text-[11px] text-textMuted">
                      {weeklyComp.isIncrease ? 'Increase from last week' : 'Decrease from last week'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="p-6 glass-panel rounded-2xl shadow-lg space-y-4">
                <div className="p-4 bg-darkBg/60 border border-borderDark/30 rounded-xl">
                  <span className="text-[10px] text-textMuted font-bold uppercase tracking-wider block mb-1">Total Logs Filtered</span>
                  <span className="text-xl font-extrabold text-white">{filteredSessions.length} sessions</span>
                </div>

                <div className="p-4 bg-darkBg/60 border border-borderDark/30 rounded-xl">
                  <span className="text-[10px] text-textMuted font-bold uppercase tracking-wider block mb-1">Total Time Invested</span>
                  <span className="text-xl font-extrabold text-accent">{totalHours} hours</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Progress;
