import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const Loader = () => {
  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const textRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();

    // Reset initial states
    gsap.set(containerRef.current, { opacity: 1 });
    gsap.set(logoRef.current, { scale: 0, rotation: -45, opacity: 0 });
    gsap.set(textRef.current, { y: 20, opacity: 0 });
    gsap.set(ringRef.current, { scale: 0.8, opacity: 0 });

    tl.to(containerRef.current, {
      duration: 0.4,
      opacity: 1,
      ease: "power2.out"
    })
    .to(logoRef.current, {
      duration: 0.8,
      scale: 1,
      rotation: 0,
      opacity: 1,
      ease: "back.out(2)"
    }, "-=0.2")
    .to(ringRef.current, {
      duration: 1,
      scale: 1,
      opacity: 1,
      ease: "power3.out"
    }, "-=0.6")
    .to(textRef.current, {
      duration: 0.6,
      y: 0,
      opacity: 1,
      ease: "power2.out"
    }, "-=0.4");

    // Continuous pulse for the ring
    gsap.to(ringRef.current, {
      scale: 1.1,
      opacity: 0.5,
      duration: 1.5,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

    // Logo subtle float
    gsap.to(logoRef.current, {
      y: -10,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });

  }, []);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#050505]"
    >
      <div className="relative flex flex-col items-center">
        {/* Animated Glow Ring */}
        <div 
          ref={ringRef}
          className="absolute w-32 h-32 rounded-full bg-gradient-to-tr from-blue-600/30 to-purple-600/30 blur-2xl" 
        />
        
        {/* Stylized "N" Logo Placeholder (Representing Netrider) */}
        <div 
          ref={logoRef}
          className="relative w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl shadow-[0_0_50px_rgba(99,102,241,0.4)] flex items-center justify-center border border-white/20"
        >
          <div className="text-4xl font-black italic text-white select-none">N</div>
          
          {/* Internal animations */}
          <div className="absolute inset-0 bg-white/10 rounded-2xl animate-pulse" />
        </div>

        <div ref={textRef} className="mt-8 text-center">
          <h2 className="text-2xl font-black italic uppercase tracking-[0.3em] text-white">
            Net<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">rider</span>
          </h2>
          <div className="mt-2 flex items-center justify-center gap-1">
            <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
            <div className="w-1 h-1 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
            <div className="w-1 h-1 bg-pink-500 rounded-full animate-bounce" />
          </div>
        </div>
      </div>

      <style>{`
        body { overflow: hidden !important; }
      `}</style>
    </div>
  );
};

export default Loader;
