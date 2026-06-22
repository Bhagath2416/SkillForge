import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn, Mail, Lock, ShieldAlert } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Login = () => {
  // const { login } = useContext(AuthContext);
  const { login, logout } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    logout();
  }, []);


  // const handleLogout = () => {
  //   logout();
  //   navigate("/login", { replace: true });
  // };
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      toast.error('Please fill in all fields.');
      setError('Please fill in all fields.');
      setLoading(false);
      return;
    }

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      toast.success('Logged in successfully!');
      navigate('/dashboard', { replace: true });
    } else {
      toast.error(res.error);
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-darkBg flex items-center justify-center px-4 relative">
      {/* Background glow effects */}
      <div className="absolute top-[20%] left-[20%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[20%] w-[40%] h-[40%] bg-[#9d4edd]/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md bg-darkSurface/65 backdrop-blur-md border border-borderDark/60 rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white">Welcome Back</h2>
          <p className="text-sm text-textMuted mt-2">Sign in to resume forging your skills</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center space-x-2.5">
            <ShieldAlert size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textMuted">
                <Mail size={18} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-darkBg/60 border border-borderDark/80 rounded-2xl text-white placeholder-textMuted/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all text-sm"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-textMuted uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textMuted">
                <Lock size={18} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-darkBg/60 border border-borderDark/80 rounded-2xl text-white placeholder-textMuted/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 py-3.5 px-4 rounded-2xl bg-accent hover:bg-accentHover text-white font-semibold shadow-lg shadow-accent/25 hover:shadow-accent/45 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : (
              <>
                <LogIn size={18} />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-textMuted">
          Don't have an account?{' '}
          <Link to="/register" className="text-accent hover:underline font-semibold">
            Register free
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
