import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import gsap from 'gsap';

const ScrollToTop = () => {
  const [visible, setVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const buttonRef = useRef(null);

  const handleScroll = () => {
    const scrolled = document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = (scrolled / height) * 100;
    
    setScrollProgress(progress);
    setVisible(scrolled > 300);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Professional Entrance/Exit using GSAP
  useEffect(() => {
    if (visible) {
      gsap.to(buttonRef.current, { 
        y: 0, 
        opacity: 1, 
        scale: 1, 
        duration: 0.5, 
        ease: "back.out(1.7)" 
      });
    } else {
      gsap.to(buttonRef.current, { 
        y: 50, 
        opacity: 0, 
        scale: 0.5, 
        duration: 0.4, 
        ease: "power2.in" 
      });
    }
  }, [visible]);

  return (
    <div className="fixed bottom-8 left-0 right-0 flex justify-center z-[9999] pointer-events-none">
      <div
        ref={buttonRef}
        className="opacity-0 translate-y-10 scale-50 pointer-events-auto"
      >
        <button
          onClick={scrollToTop}
          className="group relative p-4 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white shadow-[0_0_30px_rgba(0,0,0,0.3)] hover:border-blue-400/50 transition-all duration-500 overflow-hidden"
          aria-label="Scroll to top"
        >
          {/* Animated Background Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Circular Progress Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
            <circle
              cx="50%"
              cy="50%"
              r="22"
              fill="transparent"
              stroke="white"
              strokeOpacity="0.1"
              strokeWidth="2"
            />
            <circle
              cx="50%"
              cy="50%"
              r="22"
              fill="transparent"
              stroke="url(#gradient)"
              strokeWidth="2"
              strokeDasharray="138"
              strokeDashoffset={138 - (138 * scrollProgress) / 100}
              strokeLinecap="round"
              className="transition-all duration-200"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4481eb" />
                <stop offset="100%" stopColor="#9b6cf3" />
              </linearGradient>
            </defs>
          </svg>

          {/* Icon with float animation */}
          <div className="relative z-10 group-hover:-translate-y-1 transition-transform duration-300">
            <ArrowUp size={22} strokeWidth={2.5} />
          </div>
        </button>

        {/* Subtle Tooltip style Label */}
        <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none font-bold tracking-widest uppercase">
          Go Up
        </span>
      </div>
    </div>
  );
};

export default ScrollToTop;