import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { 
  UserPlus, UserCheck, BookOpen, Laptop, 
  ClipboardCheck, Award, ArrowRight, ArrowDown, Info, Sparkles 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const HowItWorks = () => {
  const sectionRef = useRef(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const steps = [
    { id: "01", title: "Sign Up", desc: "Create your account on NetRider.", icon: <UserPlus className="text-blue-400" size={32} />, color: "from-blue-500/20", details: "Registration is free. Verify your email to unlock the ecosystem." },
    { id: "02", title: "Complete Profile", desc: "Fill in your professional details.", icon: <UserCheck className="text-purple-400" size={32} />, color: "from-purple-500/20", details: "AI engine tailors recommendations based on your goals." },
    { id: "03", title: "Get Enrolled", desc: "Enroll in industry-standard courses.", icon: <BookOpen className="text-indigo-400" size={32} />, color: "from-indigo-500/20", details: "Gain lifetime access to modules and community forums." },
    { id: "04", title: "Start Studying", desc: "Access materials through our LMS.", icon: <Laptop className="text-blue-400" size={32} />, color: "from-blue-500/20", details: "Engage with 4K video content and interactive labs." },
    { id: "05", title: "Take Assessments", desc: "Validate your knowledge with labs.", icon: <ClipboardCheck className="text-purple-400" size={32} />, color: "from-purple-500/20", details: "Test your skills with scenario-based assessments." },
    { id: "06", title: "Get Certified", desc: "Earn blockchain-verified certificates.", icon: <Award className="text-yellow-400" size={32} />, color: "from-yellow-500/20", details: "Credentials recognized by top-tier recruiters globally." }
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
    const ctx = gsap.context(() => {
      gsap.fromTo(".step-wrapper", { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" });
      
      gsap.fromTo(".draw-path", 
        { strokeDashoffset: 1000 }, 
        { strokeDashoffset: 0, duration: 3, ease: "power1.inOut", repeat: -1 }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} className="relative min-h-screen bg-[#020202] text-white pt-52 pb-40 px-6 overflow-hidden font-outfit">
      
      {/* Background Glows */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/5 blur-[180px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* --- HERO SECTION --- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-40 text-left">
          <div className="hiw-header">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 mb-8 backdrop-blur-md">
              <Sparkles size={14} className="text-blue-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-200">Execution Strategy</span>
            </div>
            <h1 className="text-6xl md:text-8xl lg:text-[100px] font-[1000] italic tracking-tighter uppercase leading-[0.9] mb-8">
              User <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-white to-purple-500">Roadmap.</span>
            </h1>
            <p className="text-gray-400 text-lg uppercase tracking-widest font-bold max-w-sm">A professional guide to mastering the NetRider ecosystem.</p>
          </div>
          
          {/* Prominent Image Section */}
          <div className="hidden lg:block relative rounded-[4rem] overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(59,130,246,0.2)]">
              <img 
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop" 
                alt="LMS Interface" 
                className="w-full h-[400px] object-cover scale-105 hover:scale-100 transition-transform duration-1000" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
          </div>
        </div>

        {/* --- STEPS GRID --- */}
        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-32 gap-x-12">
          
          {/* --- SVG BRIDGE (Step 3 -> Step 4) --- */}
          <svg className="absolute hidden lg:block w-full h-[800px] pointer-events-none" style={{ top: '10%', left: 0, zIndex: 0 }}>
            <path 
              className="draw-path"
              d="M 1100 150 C 1250 150, 1250 280, 210 280 L 210 380" 
              fill="transparent" 
              stroke="url(#lineGrad)" 
              strokeWidth="2" 
              strokeDasharray="10,10"
            />
            {/* Pulsing end point touching Step 4 Top Border */}
            <circle cx="210" cy="380" r="5" fill="#3b82f6" className="animate-pulse shadow-blue-500 shadow-2xl" />
            
            <defs>
              <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="1" />
              </linearGradient>
            </defs>
          </svg>

          {steps.map((step, i) => (
            <div 
              key={step.id} 
              className="step-wrapper relative h-full"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="step-card group relative p-10 bg-white/[0.02] border border-white/10 rounded-[3.5rem] hover:border-blue-500/40 transition-all duration-500 h-full shadow-2xl z-10 flex flex-col backdrop-blur-sm">
                
                {/* ID Number Watermark */}
                <div className="absolute top-8 right-10 text-6xl font-black text-white/[0.03] italic pointer-events-none group-hover:text-blue-500/10 transition-colors">
                    {step.id}
                </div>
                
                {/* Icon Section */}
                <div className={`relative z-10 w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-8 border border-white/10 shadow-xl group-hover:scale-110 transition-transform`}>
                  {step.icon}
                </div>

                <h3 className="relative z-10 text-2xl font-bold mb-4 uppercase tracking-tighter italic group-hover:text-blue-400 transition-colors">{step.title}</h3>
                <p className="relative z-10 text-gray-500 text-[11px] font-black uppercase tracking-widest leading-relaxed mb-4">{step.desc}</p>
                
                {/* Details on Hover */}
                <AnimatePresence>
                  {hoveredIndex === i && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }} 
                        animate={{ opacity: 1, scale: 1 }} 
                        exit={{ opacity: 0, scale: 0.95 }} 
                        className="absolute inset-0 z-50 p-10 bg-black/90 flex flex-col justify-center border border-blue-500/40 rounded-[3.5rem] backdrop-blur-xl"
                    >
                        <p className="text-gray-100 text-sm leading-relaxed italic font-medium">"{step.details}"</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* --- STEP CONNECTORS --- */}
              
              {/* Horizontal Arrows (1->2, 2->3, 4->5, 5->6) */}
              {((i >= 0 && i < 2) || (i >= 3 && i < 5)) && (
                <div className="hidden lg:block absolute -right-10 top-1/2 -translate-y-1/2 z-20 opacity-20 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="text-blue-500" size={30} />
                </div>
              )}

              {/* Mobile Arrows */}
              {i !== steps.length - 1 && (
                <div className="lg:hidden absolute -bottom-16 left-1/2 -translate-x-1/2 opacity-20">
                  <ArrowDown className="text-blue-500 animate-bounce" size={24} />
                </div>
              )}

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;