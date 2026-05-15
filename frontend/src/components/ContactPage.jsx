import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { 
  ArrowRight, Mail, Phone, MapPin, 
  Linkedin, Twitter, Globe, ArrowUpRight, CheckCircle2 
} from 'lucide-react';

const ContactPage = () => {
  const pageRef = useRef(null);
  const formRef = useRef(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    window.scrollTo(0, 0);
    const ctx = gsap.context(() => {
      gsap.from(".reveal", {
        y: 40,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "expo.out"
      });
      
      gsap.to(".glow-ball", {
        x: "random(-100, 100)",
        y: "random(-100, 100)",
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    // Simple Validation Logic
    let newErrors = {};
    if (!data.name) newErrors.name = true;
    if (!data.email || !/\S+@\S+\.\S+/.test(data.email)) newErrors.email = true;
    if (!data.message) newErrors.message = true;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Shake animation for error
      gsap.to(formRef.current, { x: -10, duration: 0.1, repeat: 3, yoyo: true });
      return;
    }

    // Success Animation Sequence
    const tl = gsap.timeline();
    tl.to(".form-content", { opacity: 0, y: -20, duration: 0.5, ease: "power2.in" })
      .set(".form-content", { display: "none" })
      .call(() => setIsSubmitted(true))
      .fromTo(".success-message", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.7)" });
  };

  return (
    <div ref={pageRef} className="relative min-h-screen bg-[#050505] text-[#e0e0e0] pt-24 md:pt-40 pb-20 px-6 md:px-12 lg:px-24 font-outfit overflow-hidden">
      
      <div className="glow-ball absolute top-[10%] left-[10%] w-[300px] md:w-[400px] h-[300px] md:h-[400px] bg-blue-600/10 blur-[100px] md:blur-[120px] rounded-full pointer-events-none" />
      <div className="glow-ball absolute bottom-[10%] right-[10%] w-[400px] md:w-[500px] h-[400px] md:h-[500px] bg-purple-600/10 blur-[120px] md:blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* --- Header Section --- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 items-end gap-10 mb-16 md:mb-24 border-b border-white/10 pb-12 md:pb-16">
          <div className="reveal">
            <h2 className="text-blue-500 font-bold uppercase tracking-[0.4em] text-[10px] md:text-xs mb-6 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-blue-500"></span> Get in Touch
            </h2>
            <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-[0.85]">
              Let's get <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/40 italic">Connected.</span>
            </h1>
          </div>
          <div className="reveal lg:text-right">
            <p className="text-gray-300 max-w-sm ml-auto text-base md:text-lg leading-relaxed font-medium">
              We help ambitious brands scale through intelligent design and AI-driven growth.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 md:gap-20">
          
          {/* 1. Left: Info Hub (5 Cols) */}
          <div className="lg:col-span-5 space-y-12 md:space-y-16 reveal pr-0 lg:pr-12 order-2 lg:order-1">
            <div className="space-y-10 md:space-y-12">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-500">Location</h4>
                <p className="text-xl md:text-2xl font-bold tracking-tight text-white">Multan, Pakistan — <br /> <span className="text-gray-500 font-medium text-lg md:text-xl">Global Operations</span></p>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-500">Contact</h4>
                <a href="mailto:info@aimarketminds.agency" className="block text-xl md:text-2xl font-bold text-white hover:text-blue-500 transition-colors break-words">info@aimarketminds.agency</a>
                <p className="text-lg md:text-xl text-gray-400 font-bold">+92 333 9991018</p>
              </div>

              <div className="pt-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-500 mb-6 md:mb-8">Follow Us</h4>
                <div className="flex gap-3 md:gap-4">
                  {[Linkedin, Twitter, Globe].map((Icon, i) => (
                    <a key={i} href="#" className="w-12 h-12 md:w-14 md:h-14 border border-white/20 rounded-2xl flex items-center justify-center text-white hover:bg-white hover:text-black transition-all duration-500 shadow-sm shadow-white/5">
                      <Icon size={18} />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-8 md:p-10 bg-white/[0.03] border border-white/10 rounded-[2rem] md:rounded-[2.5rem] relative overflow-hidden group hidden md:block">
               <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/20 blur-[60px]" />
               <p className="text-sm text-gray-300 font-medium leading-relaxed italic mb-6">
                 "Our philosophy is simple: Build things that work, and work with people who care."
               </p>
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white">Founding Team</span>
               </div>
            </div>
          </div>

          {/* 2. Right: Form (7 Cols) - With Logic */}
          <div className="lg:col-span-7 reveal order-1 lg:order-2">
            <div ref={formRef} className="bg-white/[0.02] border border-white/5 p-6 md:p-12 rounded-[2rem] md:rounded-[3rem] min-h-[500px] flex flex-col justify-center">
              
              {!isSubmitted ? (
                <form className="form-content space-y-10 md:space-y-12" onSubmit={handleSubmit} noValidate>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 md:gap-y-12">
                    
                    <div className={`group relative border-b-2 py-4 transition-all duration-300 ${errors.name ? 'border-red-500' : 'border-white/30 focus-within:border-blue-500'}`}>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-blue-500 mb-2">Your Name</label>
                      <input name="name" type="text" placeholder="John Doe" className="w-full bg-transparent outline-none text-lg md:text-xl font-bold text-white placeholder:text-gray-700" />
                    </div>

                    <div className={`group relative border-b-2 py-4 transition-all duration-300 ${errors.email ? 'border-red-500' : 'border-white/30 focus-within:border-blue-500'}`}>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-blue-500 mb-2">Your Email</label>
                      <input name="email" type="email" placeholder="john@example.com" className="w-full bg-transparent outline-none text-lg md:text-xl font-bold text-white placeholder:text-gray-700" />
                    </div>

                    <div className="group relative border-b-2 border-white/30 py-4 focus-within:border-blue-500 transition-all md:col-span-2">
                      <label className="block text-[10px] font-black uppercase tracking-widest text-blue-500 mb-2">What service are you looking for?</label>
                      <select name="category" className="w-full bg-transparent outline-none text-lg md:text-xl font-bold text-white appearance-none cursor-pointer">
                        <option className="bg-black text-white">Select a category</option>
                        <option className="bg-black text-white">Artificial Intelligence</option>
                        <option className="bg-black text-white">Full Stack Development</option>
                        <option className="bg-black text-white">Brand Strategy</option>
                      </select>
                      <ArrowUpRight className="absolute right-0 bottom-6 text-blue-500" size={20} />
                    </div>

                    <div className={`group relative border-b-2 py-4 transition-all md:col-span-2 ${errors.message ? 'border-red-500' : 'border-white/30 focus-within:border-blue-500'}`}>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-blue-500 mb-2">Your Message</label>
                      <textarea name="message" rows="3" placeholder="Tell us about your project..." className="w-full bg-transparent outline-none text-lg md:text-xl font-bold text-white placeholder:text-gray-700 resize-none"></textarea>
                    </div>
                  </div>

                  <button type="submit" className="w-full md:w-auto relative group px-10 md:px-12 py-5 md:py-6 bg-white text-black rounded-full font-black uppercase tracking-widest text-[10px] md:text-xs transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-4">
                    Send Request
                    <div className="bg-black rounded-full p-2 text-white group-hover:translate-x-2 transition-transform">
                      <ArrowRight size={14} />
                    </div>
                  </button>
                </form>
              ) : (
                <div className="success-message text-center space-y-6 py-12">
                  <div className="flex justify-center">
                    <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center border border-blue-500/20">
                      <CheckCircle2 size={40} className="text-blue-500" />
                    </div>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black uppercase tracking-tighter">Request Received</h3>
                  <p className="text-gray-400 max-w-xs mx-auto">Thank you for reaching out. Our team will review your project and get back to you within 24 hours.</p>
                  <button onClick={() => setIsSubmitted(false)} className="text-blue-500 font-bold uppercase tracking-widest text-xs hover:underline pt-4">Send another message</button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ContactPage;