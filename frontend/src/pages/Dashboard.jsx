import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Award, Clock, Target, Plus, Zap, CheckCircle2, ChevronRight, MessageCircle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [skills, setSkills] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Session form state
  const [selectedSkill, setSelectedSkill] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [quickLogSuccess, setQuickLogSuccess] = useState(false);
  const [quickLogError, setQuickLogError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [skillsRes, sessionsRes, goalsRes] = await Promise.all([
        api.get('/api/skills'),
        api.get('/api/sessions'),
        api.get('/api/goals')
      ]);
      setSkills(skillsRes.data);
      setSessions(sessionsRes.data);
      setGoals(goalsRes.data);
      if (skillsRes.data.length > 0) {
        setSelectedSkill(skillsRes.data[0].id);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLog = async (e) => {
    e.preventDefault();
    setQuickLogError('');
    setQuickLogSuccess(false);

    if (!selectedSkill || !duration) {
      setQuickLogError('Please specify a skill and duration.');
      return;
    }

    try {
      const parsedDuration = parseInt(duration, 10);
      const response = await api.post('/api/sessions', {
        skillId: selectedSkill,
        duration: parsedDuration,
        notes,
        date: new Date().toISOString()
      });

      // Update local state
      setSessions([response.data, ...sessions]);
      setDuration('');
      setNotes('');
      setQuickLogSuccess(true);
      setTimeout(() => setQuickLogSuccess(false), 3000);
    } catch (err) {
      setQuickLogError(err.response?.data?.error || 'Failed to log session.');
    }
  };

  // Compute stat totals
  const totalDuration = sessions.reduce((acc, curr) => acc + curr.duration, 0);
  const totalHours = (totalDuration / 60).toFixed(1);
  const achievedGoalsCount = goals.filter(g => g.achieved).length;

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
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Hello, {user?.name}!</h1>
            <p className="text-textMuted text-sm mt-1">Here is your skill progression summary for today.</p>
          </div>
          <div className="mt-4 md:mt-0 flex space-x-3">
            <Link
              to="/mentor"
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-accent/15 border border-accent/30 text-accent hover:bg-accent/25 transition-all text-sm font-semibold"
            >
              <MessageCircle size={16} />
              <span>Ask AI Mentor</span>
            </Link>
            <Link
              to="/skills"
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accentHover text-white shadow-lg shadow-accent/20 transition-all text-sm font-semibold"
            >
              <Plus size={16} />
              <span>Manage Skills</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="p-6 bg-darkSurface border border-borderDark/40 rounded-2xl flex items-center space-x-4 shadow-lg shadow-black/30">
            <div className="p-3.5 bg-accent/15 rounded-xl text-accent">
              <Award size={24} />
            </div>
            <div>
              <p className="text-xs text-textMuted font-medium uppercase tracking-wider">Total Skills</p>
              <p className="text-2xl font-extrabold">{skills.length}</p>
            </div>
          </div>
          
          <div className="p-6 bg-darkSurface border border-borderDark/40 rounded-2xl flex items-center space-x-4 shadow-lg shadow-black/30">
            <div className="p-3.5 bg-[#4cc9f0]/15 rounded-xl text-[#4cc9f0]">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-xs text-textMuted font-medium uppercase tracking-wider">Practice Time</p>
              <p className="text-2xl font-extrabold">{totalHours} hrs</p>
            </div>
          </div>

          <div className="p-6 bg-darkSurface border border-borderDark/40 rounded-2xl flex items-center space-x-4 shadow-lg shadow-black/30">
            <div className="p-3.5 bg-[#f72585]/15 rounded-xl text-[#f72585]">
              <Target size={24} />
            </div>
            <div>
              <p className="text-xs text-textMuted font-medium uppercase tracking-wider">Active Goals</p>
              <p className="text-2xl font-extrabold">{goals.length - achievedGoalsCount}</p>
            </div>
          </div>

          <div className="p-6 bg-darkSurface border border-borderDark/40 rounded-2xl flex items-center space-x-4 shadow-lg shadow-black/30">
            <div className="p-3.5 bg-green-500/15 rounded-xl text-green-400">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-xs text-textMuted font-medium uppercase tracking-wider">Completed Goals</p>
              <p className="text-2xl font-extrabold">{achievedGoalsCount}</p>
            </div>
          </div>
        </div>

        {/* Dashboard Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column (2/3 width on large screens): Skills list */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                  <Zap size={20} className="text-accent" />
                  <span>My Skill Arsenal</span>
                </h2>
                <Link to="/skills" className="text-accent hover:underline text-sm font-semibold flex items-center space-x-1">
                  <span>View all</span>
                  <ChevronRight size={16} />
                </Link>
              </div>
              
              {skills.length === 0 ? (
                <div className="p-8 text-center bg-darkSurface rounded-2xl border border-borderDark/30">
                  <Award size={48} className="mx-auto text-textMuted/40 mb-3" />
                  <p className="text-textMuted text-sm">No skills forged yet. Let's create your first skill!</p>
                  <Link to="/skills" className="mt-4 inline-block px-4 py-2 bg-accent rounded-xl text-sm font-semibold">
                    Forge a Skill
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {skills.map(skill => (
                    <div
                      key={skill.id}
                      className="p-5 bg-darkSurface rounded-2xl border border-borderDark/35 flex flex-col justify-between hover:border-accent/40 hover:-translate-y-0.5 transition-all shadow-md group"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <span
                            className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: skill.color }}
                          ></span>
                          <div>
                            <h4 className="font-bold text-white group-hover:text-accent transition-colors">{skill.name}</h4>
                            <span className="text-xs text-textMuted">{skill.category}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-[#1d1d33] px-2 py-1 rounded-md text-textMuted border border-borderDark">
                          {skill.proficiency}
                        </span>
                      </div>
                      
                      {/* Skill progress meter */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-textMuted">
                          <span>Progress to next rank</span>
                          <span>
                            {skill.proficiency === 'BEGINNER' && '25%'}
                            {skill.proficiency === 'INTERMEDIATE' && '50%'}
                            {skill.proficiency === 'ADVANCED' && '75%'}
                            {skill.proficiency === 'EXPERT' && '100%'}
                          </span>
                        </div>
                        <div className="w-full bg-[#1b1b2f] h-2 rounded-full overflow-hidden">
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
                  ))}
                </div>
              )}
            </div>

            {/* Recent Practice Log List */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                  <Clock size={20} className="text-accent" />
                  <span>Recent Activity</span>
                </h2>
                <Link to="/progress" className="text-accent hover:underline text-sm font-semibold flex items-center space-x-1">
                  <span>View full log</span>
                  <ChevronRight size={16} />
                </Link>
              </div>

              {sessions.length === 0 ? (
                <div className="p-8 text-center bg-darkSurface rounded-2xl border border-borderDark/30 text-textMuted text-sm">
                  No practice sessions logged yet. Get practicing!
                </div>
              ) : (
                <div className="bg-darkSurface rounded-2xl border border-borderDark/40 divide-y divide-borderDark/40 overflow-hidden shadow-lg">
                  {sessions.slice(0, 4).map(session => (
                    <div key={session.id} className="p-4 flex items-center justify-between hover:bg-[#151526]/50 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold text-xs" style={{ backgroundColor: session.skill?.color || '#6c63ff' }}>
                          {session.duration}m
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-white">{session.skill?.name || 'Skill'}</h4>
                          <p className="text-xs text-textMuted truncate max-w-[250px] sm:max-w-md">{session.notes || 'No session notes.'}</p>
                        </div>
                      </div>
                      <span className="text-xs text-textMuted font-medium">
                        {new Date(session.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Column (1/3 width): Quick Log Form & active goals summary */}
          <div className="space-y-8">
            
            {/* Quick Practice Logger */}
            {skills.length > 0 && (
              <div className="bg-darkSurface p-6 rounded-2xl border border-borderDark/40 shadow-lg shadow-black/30">
                <h3 className="font-bold text-lg text-white mb-4 flex items-center space-x-2">
                  <Clock size={18} className="text-accent" />
                  <span>Quick Log Session</span>
                </h3>
                
                {quickLogSuccess && (
                  <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 text-green-400 text-xs rounded-xl">
                    Session logged successfully!
                  </div>
                )}
                
                {quickLogError && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl">
                    {quickLogError}
                  </div>
                )}

                <form onSubmit={handleQuickLog} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Select Skill</label>
                    <select
                      value={selectedSkill}
                      onChange={(e) => setSelectedSkill(e.target.value)}
                      className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                    >
                      {skills.map(skill => (
                        <option key={skill.id} value={skill.id}>{skill.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Duration (minutes)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 45"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white placeholder-textMuted/40 focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-1.5">Notes (Optional)</label>
                    <textarea
                      placeholder="What did you work on today?"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      className="w-full bg-darkBg/60 border border-borderDark/80 rounded-xl px-3 py-2.5 text-sm text-white placeholder-textMuted/40 focus:outline-none focus:border-accent resize-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-accent hover:bg-accentHover text-white text-sm font-semibold shadow-md shadow-accent/20 transition-all flex items-center justify-center space-x-1.5"
                  >
                    <Plus size={16} />
                    <span>Log Workout</span>
                  </button>
                </form>
              </div>
            )}

            {/* Upcoming Goals */}
            <div className="bg-darkSurface p-6 rounded-2xl border border-borderDark/40 shadow-lg shadow-black/30">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg text-white flex items-center space-x-2">
                  <Target size={18} className="text-accent" />
                  <span>Goals In Sight</span>
                </h3>
                <Link to="/goals" className="text-xs font-semibold text-accent hover:underline">
                  Manage
                </Link>
              </div>

              {goals.filter(g => !g.achieved).length === 0 ? (
                <p className="text-xs text-textMuted text-center py-4">No active milestones. Add some targets!</p>
              ) : (
                <div className="space-y-3.5">
                  {goals.filter(g => !g.achieved).slice(0, 3).map(goal => (
                    <div key={goal.id} className="p-3 bg-darkBg/50 border border-borderDark/45 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-xs text-white">{goal.skill?.name || 'Skill Goal'}</h4>
                        <span className="text-[9px] uppercase tracking-wider text-accent font-semibold">Target: {goal.targetLevel}</span>
                      </div>
                      <span className="text-[10px] text-textMuted bg-[#1d1d33] px-2 py-1 rounded border border-borderDark">
                        {new Date(goal.targetDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
