import React, { useContext, useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Hammer, LogOut, Menu, X, LayoutDashboard, Award, 
  Calendar, Target, BarChart2, MessageSquareCode, Sun, Moon, User
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Dark/Light Theme State
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
    navigate('/');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/skills', label: 'Skills', icon: Award },
    { to: '/progress', label: 'Practice Log', icon: Calendar },
    { to: '/goals', label: 'Goals', icon: Target },
    { to: '/analytics', label: 'Analytics', icon: BarChart2 },
    { to: '/mentor', label: 'AI Mentor', icon: MessageSquareCode },
  ];

  // Helper to get initials
  const getInitials = (name) => {
    if (!name) return 'SF';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0e0e1b]/80 backdrop-blur-md border-b border-borderDark/30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 text-white font-extrabold text-xl tracking-wider">
              <span className="p-2 bg-accent rounded-xl text-white shadow-lg shadow-accent/25">
                <Hammer size={20} className="transform -rotate-45" />
              </span>
              <span className="text-white-force">Skill<span className="text-accent">Forge</span></span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          {user && (
            <div className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-accent/15 text-accent shadow-sm'
                          : 'text-textMuted hover:bg-[#1a1a2e]/60 hover:text-white'
                      }`
                    }
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          )}

          {/* Action cluster on desktop */}
          <div className="hidden md:flex items-center space-x-4">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-[#1e1e30] border border-borderDark/50 text-textMuted hover:text-white hover:border-accent/30 transition-all shadow-md"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                {/* User avatar circle */}
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-[#9d4edd] text-white font-bold text-sm flex items-center justify-center shadow-lg shadow-accent/20 border border-white/10 hover:scale-105 transition-all text-white-force"
                >
                  {getInitials(user.name)}
                </button>

                {/* Avatar Dropdown */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-56 glass-panel rounded-2xl p-4 shadow-xl z-50 text-left bg-darkSurface/95 border-borderDark/70">
                    <div className="pb-3 border-b border-borderDark/30">
                      <p className="text-xs text-textMuted font-bold uppercase tracking-wider">Signed in as</p>
                      <p className="text-sm font-extrabold text-white truncate mt-0.5">{user.name}</p>
                      <p className="text-xs text-textMuted truncate mt-0.5">{user.email}</p>
                    </div>

                    <div className="pt-3">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 p-2 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all text-xs font-semibold"
                      >
                        <LogOut size={15} />
                        <span>Logout Account</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-x-3">
                <Link
                  to="/login"
                  className="text-textMuted hover:text-white text-sm font-semibold transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-accent hover:bg-accentHover text-white text-sm font-semibold shadow-md shadow-accent/20 transition-all text-white-force"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile cluster */}
          <div className="flex items-center space-x-2 md:hidden">
            {/* Theme Toggle (Mobile) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-[#1e1e30] border border-borderDark/50 text-textMuted hover:text-white transition-all shadow-md"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {user && (
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-xl text-textMuted hover:text-white hover:bg-[#1e1e30] focus:outline-none"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {user && isOpen && (
        <div className="md:hidden bg-[#0a0a0f] border-b border-borderDark/40">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center space-x-2 px-3 py-2.5 rounded-xl text-base font-semibold transition-all ${
                      isActive
                        ? 'bg-accent/15 text-accent'
                        : 'text-textMuted hover:bg-[#1a1a2e] hover:text-white'
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <div className="pt-4 pb-2 border-t border-borderDark/40 px-3">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-[#9d4edd] text-white font-bold text-sm flex items-center justify-center text-white-force">
                  {getInitials(user.name)}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-extrabold text-white">{user.name}</span>
                  <span className="text-xs text-textMuted">{user.email}</span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-sm font-semibold transition-all"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
