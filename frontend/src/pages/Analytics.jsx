import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, Cell,
  AreaChart, Area
} from 'recharts';
import { 
  BarChart3, LineChart as LineIcon, ShieldAlert, Award, Calendar, 
  TrendingUp, Clock, Flame, Zap, Play, Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SkeletonChartGrid, SkeletonStats } from '../components/SkeletonLoader';

const PROFICIENCY_VALUES = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4
};

const Analytics = () => {
  const [sessions, setSessions] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState('30'); // '7', '30', '90', 'all'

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
    } catch (err) {
      setError('Failed to fetch analytics data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg text-white pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="h-8 w-48 bg-gray-700/30 rounded mb-8 animate-pulse" />
          <SkeletonStats />
          <SkeletonChartGrid />
        </div>
      </div>
    );
  }

  // --- Filtering Sessions By Date ---
  const getFilteredSessions = () => {
    if (dateRange === 'all') return sessions;
    const limitDate = new Date();
    limitDate.setDate(limitDate.getDate() - parseInt(dateRange, 10));
    return sessions.filter(s => new Date(s.date) >= limitDate);
  };

  const filteredSessions = getFilteredSessions();

  // --- Data Calculations ---
  
  // 1. Most Practiced Skill
  const getMostPracticedSkill = () => {
    if (filteredSessions.length === 0) return 'None';
    const durations = {};
    filteredSessions.forEach(s => {
      const name = s.skill?.name || 'Unknown';
      durations[name] = (durations[name] || 0) + s.duration;
    });
    let maxSkill = 'None';
    let maxVal = -1;
    Object.entries(durations).forEach(([name, val]) => {
      if (val > maxVal) {
        maxVal = val;
        maxSkill = name;
      }
    });
    return maxSkill;
  };

  // 2. Longest Session
  const getLongestSession = () => {
    if (filteredSessions.length === 0) return 0;
    return Math.max(...filteredSessions.map(s => s.duration));
  };

  // 3. Weekly Average Hours
  const getWeeklyAverageHours = () => {
    if (filteredSessions.length === 0) return '0.0';
    const totalMinutes = filteredSessions.reduce((acc, s) => acc + s.duration, 0);
    const totalHours = totalMinutes / 60;
    
    let weeks = 1;
    if (dateRange === '7') weeks = 1;
    else if (dateRange === '30') weeks = 4.3;
    else if (dateRange === '90') weeks = 13;
    else {
      // Find difference between first session and today
      const dates = sessions.map(s => new Date(s.date).getTime());
      if (dates.length > 0) {
        const minDate = Math.min(...dates);
        const diffMs = Date.now() - minDate;
        weeks = Math.max(1, diffMs / (1000 * 60 * 60 * 24 * 7));
      }
    }
    return (totalHours / weeks).toFixed(1);
  };

  // --- Chart 1: Hours logged per week for last 8 weeks (Line) ---
  const getLineChartData = () => {
    const data = [];
    const now = new Date();
    
    // Create 8 weeks containers
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
      // Label like "W-3" or week beginning date
      const label = weekStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      
      const weekObj = {
        name: label,
        startMs: new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate()).getTime() - 3.5 * 24 * 60 * 60 * 1000,
        endMs: new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate()).getTime() + 3.5 * 24 * 60 * 60 * 1000
      };
      
      // Initialize skills
      skills.forEach(s => {
        weekObj[s.name] = 0;
      });
      data.push(weekObj);
    }

    filteredSessions.forEach(session => {
      const sessionMs = new Date(session.date).getTime();
      const skillName = session.skill?.name;
      if (!skillName) return;

      // Find which week this session falls into
      const week = data.find(w => sessionMs >= w.startMs && sessionMs < w.endMs);
      if (week && week[skillName] !== undefined) {
        week[skillName] = parseFloat((week[skillName] + session.duration / 60).toFixed(2));
      }
    });

    return data;
  };

  // --- Chart 2: Proficiency across all skills (Radar) ---
  const getRadarChartData = () => {
    return skills.map(s => ({
      subject: s.name,
      value: PROFICIENCY_VALUES[s.proficiency] || 1,
      fullMark: 4
    }));
  };

  // --- Chart 3: Total hours per skill (Horizontal Bar) ---
  const getBarChartData = () => {
    const hours = {};
    skills.forEach(s => {
      hours[s.name] = { total: 0, color: s.color };
    });

    filteredSessions.forEach(s => {
      const name = s.skill?.name;
      if (name && hours[name]) {
        hours[name].total += s.duration / 60;
      }
    });

    return Object.entries(hours)
      .map(([name, obj]) => ({
        name,
        hours: parseFloat(obj.total.toFixed(1)),
        color: obj.color
      }))
      .sort((a, b) => b.hours - a.hours);
  };

  // --- Chart 4: Cumulative hours over time (Area) ---
  const getAreaChartData = () => {
    const sorted = [...filteredSessions].sort((a, b) => new Date(a.date) - new Date(b.date));
    let runningTotal = 0;
    
    return sorted.map(s => {
      runningTotal += s.duration / 60;
      return {
        dateLabel: new Date(s.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        cumulative: parseFloat(runningTotal.toFixed(1))
      };
    });
  };

  const lineData = getLineChartData();
  const radarData = getRadarChartData();
  const barData = getBarChartData();
  const areaData = getAreaChartData();

  return (
    <div className="min-h-screen bg-darkBg text-white pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Top bar with headers and range filter */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white flex items-center space-x-2">
              <TrendingUp className="text-accent" />
              <span>Metrics & Analytics</span>
            </h1>
            <p className="text-textMuted text-sm mt-1">Delve into practice patterns and structural metrics.</p>
          </div>
          
          {/* Filter tabs */}
          <div className="flex bg-[#12121e] border border-borderDark rounded-xl p-1 max-w-sm self-start">
            {[
              { id: '7', label: '7D' },
              { id: '30', label: '30D' },
              { id: '90', label: '3M' },
              { id: 'all', label: 'ALL' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setDateRange(tab.id)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  dateRange === tab.id
                    ? 'bg-accent text-white shadow'
                    : 'text-textMuted hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center space-x-2.5">
            <ShieldAlert size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {sessions.length === 0 ? (
          <div className="p-12 text-center bg-darkSurface rounded-3xl border border-borderDark/30 max-w-lg mx-auto">
            <Award size={64} className="mx-auto text-textMuted/45 mb-4 animate-float" />
            <h3 className="font-extrabold text-xl mb-2">No Practice Logs Available</h3>
            <p className="text-sm text-textMuted">You need to log practice workouts in order to render metrics. Go ahead and log your first practice session!</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            
            {/* Stats Summary Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 glass-panel rounded-2xl flex items-center space-x-4 shadow-lg shadow-black/25">
                <div className="p-3.5 bg-accent/15 rounded-xl text-accent">
                  <Flame size={24} />
                </div>
                <div>
                  <p className="text-xs text-textMuted font-bold uppercase tracking-wider">Most Practiced</p>
                  <p className="text-xl font-extrabold">{getMostPracticedSkill()}</p>
                </div>
              </div>
              
              <div className="p-6 glass-panel rounded-2xl flex items-center space-x-4 shadow-lg shadow-black/25">
                <div className="p-3.5 bg-[#4cc9f0]/15 rounded-xl text-[#4cc9f0]">
                  <Clock size={24} />
                </div>
                <div>
                  <p className="text-xs text-textMuted font-bold uppercase tracking-wider">Longest Session</p>
                  <p className="text-xl font-extrabold">{getLongestSession()} mins</p>
                </div>
              </div>

              <div className="p-6 glass-panel rounded-2xl flex items-center space-x-4 shadow-lg shadow-black/25">
                <div className="p-3.5 bg-[#f72585]/15 rounded-xl text-[#f72585]">
                  <Zap size={24} />
                </div>
                <div>
                  <p className="text-xs text-textMuted font-bold uppercase tracking-wider">Weekly Average</p>
                  <p className="text-xl font-extrabold">{getWeeklyAverageHours()} hrs / wk</p>
                </div>
              </div>
            </div>

            {/* 2x2 Grid of Chart Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* 1. Line Chart: Weekly Hours Per Skill */}
              <div className="p-6 glass-panel rounded-3xl shadow-xl flex flex-col justify-between h-96">
                <div className="mb-4">
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <LineIcon size={18} className="text-accent" />
                    <span>Practice Trajectory (Last 8 Weeks)</span>
                  </h3>
                  <p className="text-xs text-textMuted mt-0.5">Hours logged weekly per technology.</p>
                </div>
                <div className="h-72 w-full flex-grow">
                  {skills.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-textMuted text-xs">No skills configured.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="h" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#12121e', borderColor: '#1f1f35', borderRadius: '12px' }}
                          labelStyle={{ color: '#white', fontWeight: 'bold' }}
                        />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                        {skills.map(s => (
                          <Line
                            key={s.id}
                            type="monotone"
                            dataKey={s.name}
                            stroke={s.color}
                            strokeWidth={2}
                            activeDot={{ r: 5 }}
                            dot={false}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* 2. Radar Chart: Proficiency Breakdown */}
              <div className="p-6 glass-panel rounded-3xl shadow-xl flex flex-col justify-between h-96">
                <div className="mb-4">
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <Award size={18} className="text-accent" />
                    <span>Expertise Footprint</span>
                  </h3>
                  <p className="text-xs text-textMuted mt-0.5">Current mastery status across all active skills.</p>
                </div>
                <div className="h-72 w-full flex-grow flex items-center justify-center">
                  {radarData.length === 0 ? (
                    <div className="text-textMuted text-xs">No skills configured.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" r="80%" data={radarData}>
                        <PolarGrid stroke="rgba(255,255,255,0.06)" />
                        <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={10} />
                        <PolarRadiusAxis 
                          angle={30} 
                          domain={[0, 4]} 
                          stroke="#94a3b8" 
                          fontSize={9} 
                          tickFormatter={(val) => 
                            val === 1 ? 'Beg' : 
                            val === 2 ? 'Int' : 
                            val === 3 ? 'Adv' : 
                            val === 4 ? 'Exp' : ''
                          }
                        />
                        <Radar
                          name="Proficiency Level"
                          dataKey="value"
                          stroke="#6c63ff"
                          fill="#6c63ff"
                          fillOpacity={0.25}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* 3. Horizontal Bar Chart: Total Hours Per Skill */}
              <div className="p-6 glass-panel rounded-3xl shadow-xl flex flex-col justify-between h-96">
                <div className="mb-4">
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <BarChart3 size={18} className="text-accent" />
                    <span>Time Contribution</span>
                  </h3>
                  <p className="text-xs text-textMuted mt-0.5">Accumulated practice hours per technology.</p>
                </div>
                <div className="h-72 w-full flex-grow">
                  {barData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-textMuted text-xs">No practice logs logged.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        layout="vertical"
                        data={barData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                        <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} unit="h" />
                        <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} width={80} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#12121e', borderColor: '#1f1f35', borderRadius: '12px' }}
                        />
                        <Bar dataKey="hours" name="Total Hours" radius={[0, 6, 6, 0]}>
                          {barData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* 4. Area Chart: Cumulative Practice */}
              <div className="p-6 glass-panel rounded-3xl shadow-xl flex flex-col justify-between h-96">
                <div className="mb-4">
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <Sparkles size={18} className="text-accent" />
                    <span>Cumulative Practice (Hours)</span>
                  </h3>
                  <p className="text-xs text-textMuted mt-0.5">Continuous growth pattern of all hours over time.</p>
                </div>
                <div className="h-72 w-full flex-grow">
                  {areaData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-textMuted text-xs">Not enough sessions logged.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6c63ff" stopOpacity={0.35}/>
                            <stop offset="95%" stopColor="#6c63ff" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="dateLabel" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="h" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#12121e', borderColor: '#1f1f35', borderRadius: '12px' }}
                        />
                        <Area
                          type="monotone"
                          dataKey="cumulative"
                          name="Total Hours"
                          stroke="#6c63ff"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorCumulative)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
};

export default Analytics;
