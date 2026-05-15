import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Globe, ArrowUpRight, CheckCircle2 } from 'lucide-react';

const Partners = () => {
  const sectionRef = useRef(null);
  const marqueeRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Smooth Fade In for Main Card
      gsap.from(".main-card", {
        y: 60,
        opacity: 0,
        duration: 1.5,
        ease: "power4.out"
      });

      // 2. Infinite Marquee Animation
      gsap.to(marqueeRef.current, {
        x: "-50%",
        duration: 25,
        repeat: -1,
        ease: "none"
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const logos = ["NASDAQ", "VOLKSWAGEN", "NETAPP", "EVENTBRITE", "SAMSUNG", "CISCO", "ADOBE", "SHOPIFY"];

  return (
    <section ref={sectionRef} className="relative w-full bg-[#020202] py-24 px-6 overflow-hidden flex flex-col justify-center">
      
      {/* --- Refined Background (No Particles) --- */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Soft Glows - Deep corners for atmosphere */}
        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-blue-600/10 blur-[150px] rounded-full opacity-50" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-600/10 blur-[150px] rounded-full opacity-50" />
        
        {/* Minimal Dot Grid Texture */}
        <div className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
            backgroundSize: '48px 48px'
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10 w-full">


        {/* --- Logo Marquee --- */}
        <div>
          <div className="flex items-center gap-6 mb-16 px-4">
             <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-white/10" />
             <p className="text-gray-500 text-[9px] font-bold uppercase tracking-[0.6em] whitespace-nowrap">
               Global Integration Partners
             </p>
             <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-white/10" />
          </div>
          
          <div className="relative flex overflow-hidden group">
            <div ref={marqueeRef} className="flex whitespace-nowrap gap-24 items-center py-4">
              {[...logos, ...logos].map((logo, i) => (
                <span key={i} className="text-3xl md:text-5xl font-black text-white/[0.08] hover:text-white/40 transition-all duration-700 cursor-default tracking-tighter uppercase italic">
                  {logo}
                </span>
              ))}
            </div>
            {/* Edge Fades */}
            <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-[#020202] to-transparent z-10" />
            <div className="absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-[#020202] to-transparent z-10" />
          </div>
        </div>

      </div>
    </section>
  );
};

export default Partners;