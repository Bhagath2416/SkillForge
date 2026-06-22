import React from 'react';
import Hero from '../components/Hero';
import { Award, Calendar, Target, MessageSquareCode } from 'lucide-react';

// import { useContext, useEffect } from "react";
// import { AuthContext } from "../context/AuthContext";

const Landing = () => {

  // const { logout } = useContext(AuthContext);

  // useEffect(() => {
  //   logout();
  // }, []);


  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col">

      {/* 3D Hero Section */}
      <Hero />

      {/* Feature Section */}
      <section className="bg-[#07070b] border-t border-white/5 py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-extrabold text-white">Everything you need to level up</h2>
            <p className="text-slate-400 mt-3 text-base max-w-xl mx-auto">
              A complete toolkit for tracking, planning, and accelerating your skill growth.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { Icon: Award, color: '#6c63ff', title: 'Skill Management', desc: 'Create custom skill cards with colors, levels, and categories.' },
              { Icon: Calendar, color: '#38bdf8', title: 'Practice Logging', desc: 'Record daily sessions, log durations, and save session notes.' },
              { Icon: Target, color: '#f472b6', title: 'Milestone Goals', desc: 'Set target dates and levels — visualize your path to mastery.' },
              { Icon: MessageSquareCode, color: '#34d399', title: 'AI Mentor Guidance', desc: 'Interact with an AI coach dedicated to optimizing your habits.' },
            ].map(({ Icon, color, title, desc }) => (
              <div
                key={title}
                className="p-6 bg-[#0e0e1a] rounded-2xl border border-white/5 hover:border-white/15 transition-all group"
              >
                <div className="mb-4 p-2.5 inline-block rounded-xl" style={{ backgroundColor: `${color}18` }}>
                  <Icon size={26} style={{ color }} className="group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="font-bold text-lg mb-2 text-white">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050508] py-8 text-center text-xs text-slate-600 border-t border-white/5">
        <p>&copy; {new Date().getFullYear()} SkillForge App. All rights reserved.</p>
      </footer>

    </div>
  );
};

export default Landing;
