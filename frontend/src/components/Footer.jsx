import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Github, Twitter, Linkedin, Mail, ArrowUpRight, Globe, Zap } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
  const footerRef = useRef(null);
  const footerBoxesRef = useRef([]);

  useEffect(() => {
    // Safety flag to track if animation has played
    let animationPlayed = false;

    const ctx = gsap.context(() => {
      // 1. Entrance animation for columns using fromTo for predictable behavior
      gsap.fromTo(".footer-column",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 95%",
            once: true,
          },
          onStart: () => { animationPlayed = true; },
        }
      );

      // Delay ScrollTrigger refresh so DOM is fully laid out
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      // 2. Parallax effect for Background Boxes (Matching Categories logic)
      const handleMouseMove = (e) => {
        const { clientX, clientY } = e;
        const xPos = (clientX / window.innerWidth - 0.5);
        const yPos = (clientY / window.innerHeight - 0.5);

        footerBoxesRef.current.forEach((box, i) => {
          if (!box) return;
          gsap.to(box, {
            x: xPos * (i + 1) * 30,
            y: yPos * (i + 1) * 30,
            duration: 1.5,
            ease: "power2.out"
          });
        });
      };

      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, footerRef);

    // Safety fallback: if animation hasn't fired after 2s, force content visible
    const safetyTimer = setTimeout(() => {
      if (!animationPlayed) {
        const footerColumns = footerRef.current?.querySelectorAll('.footer-column');
        footerColumns?.forEach(col => {
          gsap.set(col, { opacity: 1, y: 0 });
        });
      }
    }, 2000);

    return () => {
      clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, []);

  return (
    <footer ref={footerRef} className="relative bg-[#000000] pt-32 pb-12 overflow-hidden border-t border-white/10">
      
      {/* --- Category-Theme Background Layer --- */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {/* Grid Overlay matching Categories */}
        <div className="absolute inset-0 opacity-[0.02]" 
          style={{ 
            backgroundImage: `linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)`, 
            backgroundSize: '80px 80px',
          }} 
        />

        {/* Floating Geometric Boxes (Matching Categories) */}
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            ref={(el) => (footerBoxesRef.current[i] = el)}
            className={`absolute border rounded-2xl backdrop-blur-[1px] opacity-20
              ${i % 2 === 0 ? 'border-blue-500/30 bg-blue-500/5' : 'border-purple-500/30 bg-purple-500/5'}`}
            style={{
              width: `${100 + i * 30}px`,
              height: `${100 + i * 30}px`,
              top: `${Math.random() * 80}%`,
              left: `${Math.random() * 90}%`,
            }}
          />
        ))}

        {/* Vibrant Glows */}
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 blur-[150px] rounded-full" />
        <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] bg-purple-700/15 blur-[150px] rounded-full" />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 relative z-10">
        
        {/* Top Section: CTA + Branding */}

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
          
          {/* Brand Identity */}
          <div className="footer-column space-y-8">
            <h3 className="text-2xl font-black text-white tracking-tighter uppercase">
              NET<span className="text-blue-400">RIDER</span>
            </h3>
            <p className="text-gray-500 text-[13px] leading-relaxed font-light">
              Designing high-performance futures through specialized neural training and architectural precision.
            </p>
            <div className="flex gap-3">
              {[Github, Twitter, Linkedin, Mail].map((Icon, i) => (
                <a key={i} href="#" className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:border-purple-500/50 hover:bg-purple-500/10 transition-all duration-300">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Nodes (Platform) */}
          <div className="footer-column space-y-8">
            <h4 className="text-[11px] font-black text-white uppercase tracking-[0.4em]">Nodes</h4>
            <ul className="space-y-4">
              {['Elite Courses', 'Live Mentorship', 'Certifications', 'Scholarships'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-gray-500 hover:text-purple-400 transition-colors text-sm font-light flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500/0 group-hover:bg-purple-500 transition-all" />
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="footer-column space-y-8">
            <h4 className="text-[11px] font-black text-white uppercase tracking-[0.4em]">Protocol</h4>
            <ul className="space-y-4">
              {['Documentation', 'Community', 'Case Studies', 'Open Source'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-gray-500 hover:text-blue-400 transition-colors text-sm font-light uppercase tracking-widest">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter (Category Skill-tag Style) */}
          <div className="footer-column space-y-8">
            <h4 className="text-[11px] font-black text-white uppercase tracking-[0.4em]">Neural Sync</h4>
            <div className="relative group">
              <input 
                type="text" 
                placeholder="ID@TERMINAL.COM"
                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 px-5 text-[11px] font-bold text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 transition-all uppercase tracking-widest"
              />
              <button className="absolute right-2 top-2 bottom-2 px-5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl text-white text-[10px] font-black shadow-lg hover:scale-105 transition-all uppercase tracking-tighter">
                Sync
              </button>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-gray-600 font-black tracking-widest uppercase">
              <Globe size={14} className="text-blue-500/50" /> System: Online 24/7
            </div>
          </div>
        </div>

        {/* Final Bar */}
        <div className="footer-column border-t border-white/5 pt-12 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-[10px] font-bold text-gray-600 tracking-[0.4em] uppercase">
            © 2026 Netrider <span className="text-purple-500/50 mx-2">//</span> All Systems Operational
          </div>
          <div className="flex gap-10">
            {['Privacy', 'Terms', 'Security'].map((text) => (
               <a key={text} href="#" className="text-[10px] font-bold text-gray-600 hover:text-white transition-colors uppercase tracking-[0.2em]">{text}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;