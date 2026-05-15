import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Lock, Fingerprint, ShieldAlert } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('admin@lms.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);

      // If returnTo is provided, redirect there (for course enrollment flow)
      if (returnTo) {
        navigate(returnTo);
      } else {
        // Otherwise, route based on user role
        if (user.role === 'admin') {
          navigate('/admin/dashboard');
        } else if (user.role === 'teacher') {
          navigate('/teacher/dashboard');
        } else if (user.role === 'student') {
          navigate('/student/dashboard');
        }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Login failed';
      setError(errorMessage);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-[#050110] flex items-center  justify-center overflow-hidden">

      {/* Main Container Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[2000px] h-[569px] bg-[#120d1e] pt-14  flex overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] border border-white/5 relative"
      >

        {/* --- LEFT SECTION: THE CIRCLE & BALLS DESIGN --- */}
        <div className="hidden lg:flex w-[45%] h-full bg-[#1b152a] relative overflow-hidden items-center justify-center">

          {/* Base Large Circle */}
          <div className="absolute w-[288px] h-[288px] bg-gradient-to-br from-purple-600 to-blue-700 rounded-full left-[-72px] shadow-[0_0_43px_rgba(126,34,206,0.3)]" />

          {/* Overlapping Rounded Balls (As per reference) */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute w-36 h-36 bg-blue-600 rounded-full bottom-0 left-14 shadow-2xl border border-white/10"
          />
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 5, repeat: Infinity }}
            className="absolute w-24 h-24 bg-purple-500 rounded-full top-7 left-14 shadow-2xl opacity-80"
          />
          <div className="absolute w-9 h-9  bg-blue-400 rounded-full top-1/2 left-[180px] blur-sm opacity-50" />

          {/* Text Overlay on Left Side */}
          <div className="relative z-10 px-9  ml-32 text-left">
            <h1 className="text-white text-3xl font-black tracking-tight leading-none mb-2.5">WELCOME</h1>
            <p className="text-purple-300 text-sm font-bold uppercase tracking-[0.2em] mb-4 ml-2">NetRider Digital Realm</p>
            <p className="text-gray-200 text-[13px] leading-relaxed max-w-[324px]">
              Initialize your secure session to access premium modules and real-time labs.
            </p>
          </div>
        </div>

        {/* --- RIGHT SECTION: THE FORM --- */}
        <div className="w-full lg:w-[45%]  h-full bg-[#120d1e] flex flex-col justify-center px-10 lg:px-16 ml-16">

          <div className="mb-8 ">
            <h2 className="text-3xl font-bold text-white tracking-tight">Sign in</h2>
            <p className="text-gray-400 text-base mt-3 leading-relaxed">
              Enter your credentials to verify your identity.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Wrapper Style - Match image shapes */}
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Username / Email"
                className="w-full bg-[#1b152a] border border-white/5 rounded-2xl py-3.5 pl-12 pr-4 text-white text-base outline-none focus:border-purple-500/50 transition-all"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-[#1b152a] border border-white/5 rounded-2xl py-3.5 pl-12 pr-4 text-white text-base outline-none focus:border-purple-500/50 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-blue-400 font-bold uppercase tracking-wider hover:text-blue-300 transition-colors cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <div className="flex items-center justify-between px-1 py-2">
              <label className="flex items-center gap-2 cursor-pointer text-gray-500 text-sm font-bold">
                <input type="checkbox" className="w-4 h-4 rounded bg-[#1b152a] border-white/10 accent-purple-600" />
                <span className='text-sm'>Remember me</span>
              </label>
              <button type="button" className="text-blue-500 text-sm font-bold cursor-pointer hover:text-blue-400 transition-colors">Forgot Password?</button>
            </div>

            {/* Main Action Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1b152a] text-white border border-white/10 hover:border-purple-500 py-3.5 rounded-2xl text-sm font-black uppercase tracking-[0.2em] transition-all shadow-xl hover:shadow-purple-500/10 cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? 'Authenticating...' : 'Sign in'}
            </button>

            {/* Separator */}
            <div className="flex items-center gap-4 py-3">
              <div className="h-[1px] flex-1 bg-white/5" />
              <span className="text-sm text-gray-600 font-bold uppercase">or</span>
              <div className="h-[1px] flex-1 bg-white/5" />
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-400 text-base font-bold uppercase tracking-wider">
              Don't have an account? <Link to="/register" className="text-purple-400 hover:text-white transition-colors ml-2 underline decoration-purple-500/20 cursor-pointer">Sign up</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}