import React, { useState, useEffect, useRef, useContext } from 'react';
import gsap from 'gsap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  
  const [activeTab, setActiveTab] = useState(
    location.pathname === '/login' ? 'login' : 'register'
  );

  const navRef = useRef(null);
  const logoRef = useRef(null);
  const itemsRef = useRef([]);
  const authRef = useRef(null);
  const activeBgRef = useRef(null);
  const loginRef = useRef(null);
  const registerRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(navRef.current, { y: -100, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "expo.out" })
      .fromTo(logoRef.current, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5 }, "-=0.5")
      .fromTo(itemsRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" }, "-=0.3")
      .fromTo(authRef.current, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5 }, "-=0.4");
  }, []);

  useEffect(() => {
    if (!user) {
      const target = activeTab === 'login' ? loginRef.current : registerRef.current;
      if (target && activeBgRef.current) {
        gsap.to(activeBgRef.current, {
          x: target.offsetLeft,
          width: target.offsetWidth,
          duration: 0.5,
          ease: "elastic.out(1, 0.8)",
        });
      }
    }
  }, [activeTab, user]);

  useEffect(() => {
    if (!user) {
      if (location.pathname === '/login') setActiveTab('login');
      if (location.pathname === '/register') setActiveTab('register');
    }
  }, [location.pathname, user]);

  // FIXED THIS FUNCTION
  const getPath = (item) => {
    switch (item) {
      case 'Home': return '/';
      case 'Courses': return '/courses';
      case 'How It Works': return '/how-it-works';
      case 'Categories': return '/categories';
      case 'Become a Teacher': return '/become-teacher'; // Lowercase & Hyphen
      case 'Contact': return '/contact';
      default: return '#';
    }
  };

  const dashboardPath = user ? (user.role === 'student' ? '/student/dashboard' : user.role === 'teacher' ? '/teacher/dashboard' : '/admin/dashboard') : null;

  return (
    <div className="fixed top-5 left-0 right-0 z-[9999] flex justify-center px-5 font-outfit antialiased">
      <nav ref={navRef} className="w-full max-w-7xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-full flex justify-between items-center py-3 pl-8 pr-3 transition-all duration-300 hover:border-white/20 shadow-2xl">
        
        <Link to="/" ref={logoRef} className="text-2xl font-black text-white tracking-tighter hover:opacity-90 transition-opacity">
          LMS
        </Link>

        <ul className="hidden lg:flex items-center gap-10">
          {['Home', 'How It Works', 'Courses', 'Categories', 'Become a Teacher', 'Contact'].map((item, index) => (
            <li key={item} ref={el => itemsRef.current[index] = el} className="relative group">
              <Link 
                to={getPath(item)} 
                className={`relative text-[14.5px] font-medium tracking-wide transition-all duration-300 ${
                  location.pathname === getPath(item) ? 'text-blue-400' : 'text-white/80 hover:text-white'
                }`}
              >
                {item}
                <span className={`absolute -bottom-1.5 left-0 h-[2px] bg-gradient-to-r from-blue-400 to-purple-500 transition-all duration-300 shadow-[0_0_8px_rgba(96,165,250,0.6)] ${
                  location.pathname === getPath(item) ? 'w-full' : 'w-0 group-hover:w-full'
                }`}></span>
              </Link>

              {item === 'Courses' && (
                <div className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-2 z-50">
                  <div className="bg-[#0A0A0A]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 shadow-2xl">
                    {[
                      { name: 'Live Virtual', path: '/category/live-virtual' },
                      { name: 'Offline', path: '/category/offline' },
                      { name: 'On-Campus', path: '/category/on-campus' },
                      { name: 'Home Tuition', path: '/category/home-tuition' }
                    ].map((cat) => (
                      <Link
                        key={cat.name}
                        to={cat.path}
                        className="block px-4 py-2.5 text-[13px] font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>

        {user ? (
          <div className="relative flex items-center p-1 bg-white/10 rounded-full border border-white/10 backdrop-blur-md">
            <Link to={dashboardPath} className="relative z-10 px-8 py-2.5 text-[13px] font-bold uppercase tracking-[0.1em] text-white">
              Dashboard
            </Link>
            <button onClick={handleLogout} className="relative z-10 px-8 py-2.5 text-[13px] font-bold uppercase tracking-[0.1em] text-white/60 hover:text-white">
              Logout
            </button>
          </div>
        ) : (
          <div ref={authRef} className="relative flex items-center p-1 bg-white/10 rounded-full border border-white/10 backdrop-blur-md">
            <div ref={activeBgRef} className="absolute h-[85%] top-[7.5%] left-0 bg-gradient-to-r from-[#4481eb] via-[#7367f0] to-[#9b6cf3] rounded-full shadow-[0_0_20px_rgba(115,103,240,0.5)] z-0 pointer-events-none" />
            <Link to="/login" ref={loginRef} onClick={() => setActiveTab('login')} className={`relative z-10 px-8 py-2.5 text-[13px] font-bold uppercase tracking-[0.1em] ${activeTab === 'login' ? 'text-white' : 'text-white/60 hover:text-white'}`}>
              Login
            </Link>
            <Link to="/register" ref={registerRef} onClick={() => setActiveTab('register')} className={`relative z-10 px-8 py-2.5 text-[13px] font-bold uppercase tracking-[0.1em] ${activeTab === 'register' ? 'text-white' : 'text-white/60 hover:text-white'}`}>
              Register
            </Link>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;