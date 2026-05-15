import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Send, CheckCircle2, ArrowRight } from 'lucide-react';
import { gsap } from 'gsap';

const NewsletterForm = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.form-container', {
        y: 60,
        opacity: 0,
        duration: 1.5,
        ease: 'power4.out'
      });

      gsap.from('.form-title', {
        y: 40,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out',
        delay: 0.2
      });

      gsap.from('.form-input', {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.1,
        delay: 0.4
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email && name) {
      setSubmitted(true);
      setTimeout(() => {
        setEmail('');
        setName('');
        setSubmitted(false);
      }, 3000);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#020202] py-24 px-6 overflow-hidden flex flex-col justify-center"
    >
      {/* --- Background Effects --- */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-purple-600/10 blur-[150px] rounded-full opacity-50" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full opacity-40" />

        {/* Grid Texture */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
            backgroundSize: '48px 48px'
          }}
        />
      </div>

      <div className="max-w-5xl mx-auto relative z-10 w-full">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="form-title text-4xl md:text-5xl font-black uppercase italic tracking-tighter text-white leading-none mb-4">
            Stay Updated <span className="text-purple-500">With Us</span>
          </h2>
          <p className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto font-medium">
            Get exclusive access to new courses, special offers, and learning resources delivered straight to your inbox.
          </p>
        </div>

        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="form-container"
        >
          <div className="relative bg-gradient-to-br from-[#0a0a0a] to-[#050505] border border-white/10 rounded-[2rem] p-8 md:p-12 shadow-2xl overflow-hidden">
            {/* Accent Border Animation */}
            <div className="absolute inset-0 rounded-[2rem] p-[1px] bg-gradient-to-r from-purple-600/50 via-transparent to-blue-600/50 pointer-events-none" />

            <form onSubmit={handleSubmit} className="relative z-10">
              {!submitted ? (
                <div className="space-y-4 md:space-y-5">
                  {/* Name Input */}
                  <div className="form-input">
                    <label className="block text-xs font-black uppercase tracking-[0.15em] text-gray-400 mb-2">
                      Full Name
                    </label>
                    <div className="relative group">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-600/20 transition-all duration-300"
                      />
                      <div className="absolute inset-0 rounded-xl bg-purple-600/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div className="form-input">
                    <label className="block text-xs font-black uppercase tracking-[0.15em] text-gray-400 mb-2">
                      Email Address
                    </label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors duration-300" size={18} />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-600/20 transition-all duration-300"
                      />
                      <div className="absolute inset-0 rounded-xl bg-purple-600/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={!email || !name}
                    className="form-input w-full mt-8 group relative overflow-hidden rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-purple-600 disabled:hover:to-purple-700 transition-all duration-300 py-3 px-6 font-bold uppercase tracking-[0.1em] text-white text-sm flex items-center justify-center gap-2"
                  >
                    <span>Subscribe Now</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-300" />
                  </button>

                  <p className="text-[11px] text-gray-500 text-center mt-4">
                    We respect your privacy. Unsubscribe anytime.
                  </p>
                </div>
              ) : (
                /* Success State */
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col items-center justify-center py-8"
                >
                  <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center mb-4 border border-purple-500/50">
                    <CheckCircle2 className="text-purple-400" size={32} />
                  </div>
                  <h3 className="text-2xl font-black text-white mb-2">Thank You!</h3>
                  <p className="text-gray-400 text-center text-sm">
                    Check your email for exclusive updates and offers.
                  </p>
                </motion.div>
              )}
            </form>
          </div>
        </motion.div>

        {/* Decorative Elements */}
        <div className="absolute top-4 right-8 w-20 h-20 bg-purple-600/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>
    </section>
  );
};

export default NewsletterForm;
