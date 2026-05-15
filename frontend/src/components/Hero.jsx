import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Zap, Shield, Cpu } from 'lucide-react';

const Hero = () => {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // 1. Initial Reveal
      tl.from(".hero-content > *", {
        x: -50,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power4.out",
      })
      .from(".visual-card", {
        scale: 0.8,
        opacity: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: "back.out(1.2)"
      }, "-=0.8");

      // 2. Floating Animation for Cards
      cardsRef.current.forEach((card, i) => {
        if (card) {
          gsap.to(card, {
            y: "random(-20, 20)",
            x: "random(-10, 10)",
            duration: `random(3, 5)`,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: i * 0.2
          });
        }
      });

      // 3. Mouse Parallax
      const handleMouseMove = (e) => {
        const { clientX, clientY } = e;
        const xPos = (clientX / window.innerWidth - 0.5);
        const yPos = (clientY / window.innerHeight - 0.5);

        gsap.to(".visual-container", {
          x: xPos * 30,
          y: yPos * 30,
          duration: 2,
          ease: "power2.out"
        });
      };

      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative min-h-screen w-full bg-[#050505] text-white overflow-hidden flex items-center px-6 lg:px-24">
      
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 blur-[120px] rounded-full" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: `radial-gradient(#ffffff 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center w-full max-w-7xl mx-auto">
        
        {/* --- Left Side: Content --- */}
        <div className="hero-content flex flex-col items-start text-left">
          

          <h1 className="text-6xl md:text-8xl font-black leading-[0.95] tracking-tight mb-6 mt-30 italic">
            LEARN FROM <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
              THE BEST.
            </span>
          </h1>

          <p className="max-w-md text-gray-400 text-lg md:text-xl mb-10 leading-relaxed font-light">
            Craft your skills in a high-performance environment. Immersive Learning built for the next generation of <span className="text-white font-bold italic">DIGITAL PIONEERS</span>
          </p>

          <div className="flex flex-wrap gap-10 items-center">
            {/* Get Started Button */}
            <button onClick={() => navigate('/login')} className="group relative px-8 py-4 bg-white text-black font-bold rounded-xl overflow-hidden transition-all duration-300 active:scale-95 shadow-[0_10px_30px_rgba(255,255,255,0.1)] hover:shadow-blue-500/20">
              <span className="relative z-10 flex items-center justify-center gap-0 group-hover:gap-3 transition-all duration-300 ease-in-out">
                Get Started 
                <ArrowRight 
                  size={20} 
                  className="w-0 opacity-0 -translate-x-4 group-hover:w-5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 ease-out" 
                />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            </button>

            {/* --- New Student Count Section (Picture Component) --- */}
            <div className="flex items-center gap-4 border-l border-white/10 pl-8">
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-[#050505] overflow-hidden bg-[#111]">
                    <img 
                      src={`https://i.pravatar.cc/100?img=${i + 10}`} 
                      alt="student" 
                      className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-300"
                    />
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-purple-500 bg-purple-500/20 backdrop-blur-sm flex items-center justify-center text-[10px] font-bold shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                  +5K
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black italic tracking-tighter leading-none text-white">Students</span>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Empowered</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- Right Side: Modern Visual Cluster --- */}
        <div className="visual-container relative h-[500px] hidden lg:block">
          {/* Main Center Card */}
          <div ref={el => cardsRef.current[0] = el} className="visual-card relative overflow-hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-96 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-[2rem] p-8 shadow-2xl z-20">
            <img
              src="src/assets/20260221_1244_image.png"
              alt="Hero"
              className="absolute inset-0 w-full h-full object-cover rounded-[2rem]  transition-all duration-700"
            />
            <div className="relative z-10 h-full flex flex-col justify-between pointer-events-none">
              <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center backdrop-blur-md border border-white/10">
                <Cpu className="text-blue-400" />
              </div>
              <div>
                <div className="h-2 w-24 bg-white/20 rounded-full mb-3" />
                <div className="h-2 w-full bg-white/10 rounded-full mb-3" />
                <div className="h-2 w-2/3 bg-white/10 rounded-full" />
              </div>
            </div>
          </div>

          {/* Floating Accents */}
          <div ref={el => cardsRef.current[1] = el} className="visual-card absolute top-10 right-10 w-32 h-32 bg-purple-500/20 backdrop-blur-lg border border-purple-500/30 rounded-3xl z-30 flex items-center justify-center shadow-purple-500/10 shadow-2xl">
            <Zap className="text-purple-400" size={40} />
          </div>

          <div ref={el => cardsRef.current[2] = el} className="visual-card absolute bottom-10 left-0 w-48 h-20 bg-blue-500/20 backdrop-blur-lg border border-blue-500/30 rounded-2xl z-10 flex items-center px-6 gap-4 shadow-2xl">
             <Shield className="text-blue-300" />
             <div className="space-y-2">
                <div className="h-1.5 w-16 bg-white/40 rounded-full" />
                <div className="h-1.5 w-10 bg-white/20 rounded-full" />
             </div>
          </div>

          {/* Abstract Circles */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] border border-white/5 rounded-full pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full pointer-events-none" />
        </div>
      </div>
    </section>
  );
};

export default Hero;