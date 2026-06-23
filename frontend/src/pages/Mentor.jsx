import React, { useState, useRef, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import ReactMarkdown from 'react-markdown';
import {
  Send, Sparkles, MessageSquare, Brain, Compass, Clock, Zap,
  Terminal, Award, BookOpen, AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

const SUGGESTED_PROMPTS = [
  { text: 'How do I beat procrastination?', icon: Clock },
  { text: 'Design a 4-week schedule for a programming skill.', icon: Brain },
  { text: 'How do I go from Intermediate to Advanced?', icon: Zap },
  { text: 'Give me tips on deliberate practice.', icon: Compass },
];

const Mentor = () => {
  const { user } = useContext(AuthContext);
  const [skills, setSkills] = useState([]);
  const [messages, setMessages] = useState([
    {
      sender: 'mentor',
      text: `Hello, ${user?.name || 'there'}! I am your SkillForge AI Mentor. I specialize in helping you deconstruct skills, build deliberate practice habits, and overcome plateaus. Let me fetch your skill vault to generate a learning roadmap.`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [skillsError, setSkillsError] = useState('');

  const messagesEndRef = useRef(null);
  const hasAutoSent = useRef(false);

  useEffect(() => {
    fetchSkills();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Auto-send the first message once skills are loaded
  useEffect(() => {
    if (!loadingSkills && skills.length > 0 && !hasAutoSent.current && messages.length === 1) {
      hasAutoSent.current = true;
      // Auto trigger the initial roadmap analysis
      const timer = setTimeout(() => {
        handleSend("Analyze my current skills and give me a personalized learning roadmap");
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [loadingSkills, skills]);

  const fetchSkills = async () => {
    try {
      setLoadingSkills(true);
      const res = await api.get('/api/skills');
      setSkills(res.data);
    } catch (err) {
      setSkillsError('Failed to load skills for AI context.');
    } finally {
      setLoadingSkills(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (textToSend) => {
    if (!textToSend.trim() || isTyping) return;

    const userMessage = {
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    // Update message log
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsTyping(true);

    try {
      // Map message history to roles suited for the backend
      const historyPayload = updatedMessages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

      // const response = await fetch('http://localhost:5000/api/mentor', {
      const response = await fetch(
        `${import.meta.env.MODE === 'development'
          ? 'http://localhost:5000'
          : 'https://skillforge-j6ja.onrender.com'}/api/mentor`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('token')}`
          },
          body: JSON.stringify({
            messages: historyPayload
          })
        });

      if (!response.ok) {
        throw new Error('Failed to stream response from backend.');
      }

      // Add a blank mentor bubble that we will stream into
      setMessages(prev => [
        ...prev,
        {
          sender: 'mentor',
          text: '',
          timestamp: new Date()
        }
      ]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let replyText = '';
      let buffer = '';




      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // Hold onto the last incomplete line

        for (const line of lines) {
          const trimmed = line.trim();
          console.log(trimmed);
          if (!trimmed) continue;

          // Parse SSE event line by line
          if (trimmed.startsWith('data:')) {
            try {
              const data = JSON.parse(trimmed.slice(5).trim());


              if (data.text) {
                replyText += data.text;
                // Live update the last bubble
                setMessages(prev => {
                  const copy = [...prev];
                  if (copy[copy.length - 1].sender === 'mentor') {
                    copy[copy.length - 1].text = replyText;
                  }
                  return copy;
                });
              }
            } catch (e) {
              // Fail silently on line splits
            }
          }
        }
      }

      // Check if any leftover buffers remain
      if (buffer.trim().startsWith('data:')) {
        try {
          const data = JSON.parse(buffer.trim().slice(5).trim());
          if (data.text) {
            replyText += data.text;
            setMessages(prev => {
              const copy = [...prev];
              if (copy[copy.length - 1].sender === 'mentor') {
                copy[copy.length - 1].text = replyText;
              }
              return copy;
            });
          }
        } catch (e) { }
      }

    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          sender: 'mentor',
          text: '⚠️ **Communication Error**: I was unable to retrieve a response. Please ensure the backend server is running and your API key is correctly configured in your `.env` file.',
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-darkBg text-white pb-6 flex flex-col lg:flex-row max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 gap-6 h-[82vh]">

      {/* Sidebar: Skills vault context */}
      <div className="lg:w-80 flex flex-col gap-4 flex-shrink-0">
        <div className="p-5 glass-panel rounded-2xl shadow-lg flex-grow flex flex-col">
          <h2 className="text-base font-bold flex items-center space-x-2 mb-1.5">
            <Sparkles size={16} className="text-accent" />
            <span>AI Coach Sidebar</span>
          </h2>
          <p className="text-xs text-textMuted leading-relaxed mb-5">
            Your skills are injected directly into the mentor's system context for tailored recommendations.
          </p>

          <span className="block text-[10px] font-bold text-textMuted uppercase tracking-wider mb-3">Your Skills Context</span>

          {loadingSkills ? (
            <div className="space-y-3.5 flex-grow">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-gray-700/20 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : skillsError ? (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center space-x-2">
              <AlertCircle size={14} className="flex-shrink-0" />
              <span>{skillsError}</span>
            </div>
          ) : skills.length === 0 ? (
            <div className="flex-grow flex flex-col justify-center items-center text-center p-4 border border-dashed border-borderDark rounded-xl">
              <Award size={28} className="text-textMuted/40 mb-2" />
              <span className="text-xs text-textMuted">No skills in vault yet.</span>
            </div>
          ) : (
            <div className="space-y-2.5 overflow-y-auto max-h-[220px] lg:max-h-none flex-grow pr-1">
              {skills.map(s => (
                <div key={s.id} className="p-2.5 bg-darkBg/50 border border-borderDark/45 rounded-xl flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }}></span>
                    <span className="text-xs font-semibold text-white truncate max-w-[120px]">{s.name}</span>
                  </div>
                  <span className="text-[9px] uppercase tracking-wide font-bold bg-[#1d1d33] border border-borderDark px-1.5 py-0.5 rounded text-textMuted">
                    {s.proficiency}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-borderDark/30 mt-4 pt-4">
            <span className="block text-[10px] font-bold text-textMuted uppercase tracking-wider mb-2.5">Suggested Questions</span>
            <div className="space-y-2">
              {SUGGESTED_PROMPTS.map((prompt, index) => {
                const Icon = prompt.icon;
                return (
                  <button
                    key={index}
                    onClick={() => handleSend(prompt.text)}
                    disabled={isTyping}
                    className="w-full text-left p-2.5 rounded-xl bg-darkBg/30 hover:bg-accent/10 border border-borderDark hover:border-accent/30 text-[11px] text-textMuted hover:text-white transition-all flex items-center space-x-2 disabled:opacity-50"
                  >
                    <Icon size={12} className="text-accent flex-shrink-0" />
                    <span className="truncate">{prompt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Chat window */}
      <div className="flex-grow flex flex-col bg-darkSurface border border-borderDark/45 rounded-2xl overflow-hidden shadow-xl h-full">
        {/* Header */}
        <div className="p-4 bg-[#12121f] border-b border-borderDark/30 flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-accent/20 text-accent flex items-center justify-center">
            <MessageSquare size={20} />
          </div>
          <div>
            <h4 className="font-bold text-sm text-white">SkillForge Mentor Core</h4>
            <span className="text-[10px] text-green-400 font-semibold flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse"></span>
              <span>Claude Streaming Active</span>
            </span>
          </div>
        </div>

        {/* Message Feed */}
        <div className="flex-grow overflow-y-auto p-5 space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed glass-panel shadow-md ${msg.sender === 'user'
                  ? 'bg-accent/80 border-accent/20 text-white rounded-tr-none'
                  : 'bg-[#151525]/75 border-borderDark/60 text-white rounded-tl-none markdown-container'
                  }`}
              >
                {msg.sender === 'mentor' ? (
                  <div className="prose prose-invert prose-sm max-w-none text-white whitespace-pre-wrap">
                    <ReactMarkdown>
                      {msg.text || '*Mentor is drafting strategy...*'}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                )}
              </div>
            </div>
          ))}

          {isTyping && messages[messages.length - 1]?.sender !== 'mentor' && (
            <div className="flex justify-start">
              <div className="bg-[#151525]/70 border border-borderDark/50 rounded-2xl rounded-tl-none p-4 flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-4 bg-[#12121f] border-t border-borderDark/30 flex items-center space-x-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isTyping}
            placeholder={isTyping ? "Generating guidance..." : "Ask your mentor a learning question..."}
            className="flex-grow bg-darkBg/60 border border-borderDark/80 rounded-xl px-4 py-3 text-sm text-white placeholder-textMuted/45 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isTyping || !input.trim()}
            className="p-3 rounded-xl bg-accent hover:bg-accentHover text-white shadow-lg shadow-accent/25 transition-all flex items-center justify-center disabled:opacity-50"
          >
            <Send size={16} />
          </button>
        </form>
      </div>

    </div>
  );
};

export default Mentor;
