import React, { useEffect, useState } from 'react';
import { 
  Users, DollarSign, Globe, Award, 
  CheckCircle2, ArrowRight, TrendingUp, 
  ShieldCheck, Sparkles, Rocket, Plus, Minus,
  BookOpen, Trophy, Video, Send, Laptop 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-white/5 last:border-0">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-8 flex items-center justify-between text-left group"
      >
        <span className="text-lg md:text-xl font-bold uppercase tracking-tighter group-hover:text-purple-400 transition-colors">
          {question}
        </span>
        <div className={`p-2 rounded-full border border-white/10 transition-transform duration-300 ${isOpen ? 'rotate-180 bg-purple-600 border-purple-600' : ''}`}>
          {isOpen ? <Minus size={16} /> : <Plus size={16} />}
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-8 text-gray-500 text-sm md:text-base leading-relaxed max-w-3xl font-medium uppercase tracking-wide">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const BecomeTeacher = () => {
  useEffect(() => { 
    window.scrollTo(0, 0); 
  }, []);

  const [activeTab, setActiveTab] = useState(0);

  const steps = [
    {
      title: "Plan your curriculum",
      text: "You start with your passion and knowledge. Then choose a promising topic with the help of our Marketplace Insights tool. The way that you teach — what you bring to it — is up to you.",
      helpTitle: "How we help you",
      helpText: "We offer plenty of resources on how to create your first course. And, our instructor dashboard and curriculum pages help keep you organized.",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=2070&auto=format&fit=crop"
    },
    {
      title: "Record your video",
      text: "Use basic tools like a smartphone or a DSLR camera. Add a good microphone and you’re ready to start. If you don’t like being on camera, just deliver your screen.",
      helpTitle: "How we help you",
      helpText: "Our support team is available to help you review your test videos and provide feedback on production quality.",
      image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=2070&auto=format&fit=crop"
    },
    {
      title: "Launch your course",
      text: "Gather your first ratings and reviews by promoting your course through social media and your professional network. Your course will be discoverable in our marketplace.",
      helpTitle: "How we help you",
      helpText: "Our custom coupon tool lets you create incentives for students, while our global promotions program helps drive traffic to your course.",
      image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2070&auto=format&fit=crop"
    }
  ];

  const faqs = [
    {
      question: "How does the revenue sharing model work?",
      answer: "We offer a transparent 60/40 split. Instructors retain 60% of every sale. Payments are processed monthly via secure gateways, and you can track your real-time earnings on your dedicated instructor dashboard."
    },
    {
      question: "Who retains the intellectual property of the courses?",
      answer: "You do. You own 100% of your content. NetRider acts as a distribution and technology partner. You are free to update or remove your content according to our standard notice period."
    },
    {
      question: "What are the technical requirements for video production?",
      answer: "To maintain platform integrity, we require 1080p minimum resolution, clear audio without background noise, and professional lighting. Our team provides a 'Quality Guideline' kit once your application is approved."
    },
    {
      question: "Does NetRider assist in course marketing?",
      answer: "Absolutely. We run aggressive targeted ad campaigns (Google, Meta, LinkedIn) and utilize our global email database to ensure your course reaches the right audience at no extra cost to you."
    }
  ];

  return (
    <div className="min-h-screen bg-[#020202] text-white font-outfit antialiased pb-24">
      
      {/* --- HERO SECTION --- */}
      <div className="relative min-h-screen flex flex-col justify-center px-6 overflow-hidden pt-32 pb-20">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-600/20 blur-[180px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-600/15 blur-[180px] rounded-full" />
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md">
              <Sparkles size={14} className="text-purple-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/70">Global Instructor Partnership</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-[1000] tracking-tighter uppercase leading-[0.85] mb-8 italic overflow-visible pb-4">
              <span className="inline-block px-6">Empower</span> <br /> 
              <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-white to-blue-500 px-6 py-2">
                Future Talent.
              </span>
            </h1>

            <div className="flex items-center gap-4 mb-8">
              <div className="h-[2px] w-12 bg-purple-600"></div>
              <p className="text-purple-400 font-black uppercase tracking-[0.2em] text-xs">
                Premium Ecosystem for Global Educators
              </p>
            </div>

            <p className="max-w-xl text-gray-400 text-lg md:text-xl font-medium tracking-tight mb-12 leading-relaxed">
              Monetize your expertise on a platform built for high-performance learning. We provide the tech, the audience, and the marketing—you provide the brilliance.
            </p>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-8">
              <Link to="/register" state={{ role: 'teacher' }} className="bg-white text-black px-12 py-6 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-all shadow-[0_0_50px_rgba(255,255,255,0.15)] active:scale-95">
                Apply Now
              </Link>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Platform Status</span>
                <span className="text-sm font-bold uppercase text-green-400 flex items-center gap-2">
                   <div className="w-2 h-2 bg-green-400 rounded-full animate-ping" /> Accepting Applications
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 rounded-[3.5rem] overflow-hidden border border-white/10 group shadow-[0_0_80px_rgba(139,92,246,0.15)]">
              <img 
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070&auto=format&fit=crop" 
                alt="Instructor Collaborating" 
                className="w-full h-[650px] object-cover transition-all duration-1000 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020202] via-purple-900/10 to-transparent opacity-90" />
              
              <div className="absolute bottom-10 left-10 right-10 bg-white/5 backdrop-blur-3xl border border-white/10 p-8 rounded-[2.5rem]">
                <div className="flex items-center gap-5">
                  <div className="p-4 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl shadow-lg">
                    <TrendingUp className="text-white" size={28} />
                  </div>
                  <div>
                    <p className="text-2xl font-[1000] tracking-tighter uppercase italic">60% Profit Share</p>
                    <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest">Industry Leading Revenue Model</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -top-10 -right-10 w-72 h-72 border border-purple-500/20 rounded-full animate-[spin_20s_linear_infinite]" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 border border-blue-500/20 rounded-full" />
          </motion.div>
        </div>
      </div>

      {/* --- REASONS TO START SECTION --- */}
      <div className="max-w-7xl mx-auto px-6 py-32 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-[1000] tracking-tighter uppercase italic">
            So many <span className="text-purple-500">reasons to start</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 text-center">
          <div className="space-y-6">
            <div className="flex justify-center">
              <BookOpen size={64} className="text-purple-500" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter">Teach your way</h3>
            <p className="text-gray-400 uppercase text-xs tracking-widest leading-relaxed">
              Publish the course you want, in the way you want, and always have control of your own content.
            </p>
          </div>
          <div className="space-y-6">
            <div className="flex justify-center">
              <Users size={64} className="text-blue-500" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter">Inspire learners</h3>
            <p className="text-gray-400 uppercase text-xs tracking-widest leading-relaxed">
              Teach what you know and help learners explore their interests, gain new skills, and advance their careers.
            </p>
          </div>
          <div className="space-y-6">
            <div className="flex justify-center">
              <Trophy size={64} className="text-yellow-500" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter">Get rewarded</h3>
            <p className="text-gray-400 uppercase text-xs tracking-widest leading-relaxed">
              Expand your professional network, build your expertise, and earn money on each paid enrollment.
            </p>
          </div>
        </div>
      </div>

      {/* --- HOW TO BEGIN (TABS) SECTION --- */}
      <div className="max-w-7xl mx-auto px-6 py-32 relative z-10 border-t border-white/5">
        <h2 className="text-5xl md:text-7xl font-[1000] tracking-tighter uppercase italic text-center mb-16">
          How to <span className="text-blue-500">begin</span>
        </h2>

        <div className="flex flex-wrap justify-center gap-4 md:gap-12 border-b border-white/10 mb-16">
          {steps.map((step, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`pb-4 text-lg md:text-2xl font-black uppercase tracking-tighter transition-all relative ${
                activeTab === index ? 'text-white' : 'text-gray-600 hover:text-gray-400'
              }`}
            >
              {step.title}
              {activeTab === index && (
                <motion.div layoutId="underline" className="absolute bottom-0 left-0 right-0 h-1 bg-purple-600" />
              )}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <p className="text-xl md:text-2xl text-gray-400 font-medium leading-relaxed">
                {steps[activeTab].text}
              </p>
              <div className="space-y-4">
                <h4 className="text-xl font-black uppercase tracking-tighter text-white">
                  {steps[activeTab].helpTitle}
                </h4>
                <p className="text-gray-500 text-lg leading-relaxed max-w-xl">
                  {steps[activeTab].helpText}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="relative rounded-[3rem] overflow-hidden border border-white/10 aspect-video lg:aspect-square"
            >
              <img 
                src={steps[activeTab].image} 
                alt={steps[activeTab].title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* --- CONTENT BENTO GRID --- */}
      <div className="max-w-7xl mx-auto px-6 relative z-10 mt-10">
        <div className="grid grid-cols-12 gap-8">
          
          <div className="col-span-12 lg:col-span-8 bg-[#0a0a0a] border border-white/5 rounded-[3.5rem] p-12 md:p-16 relative overflow-hidden group">
            <div className="relative z-10">
                <h3 className="text-xs font-black uppercase tracking-[0.5em] text-purple-500 mb-8 italic">Strategic Advantage</h3>
                <h2 className="text-4xl md:text-5xl font-[1000] tracking-tighter uppercase leading-none mb-8 text-white">
                  Focus on Teaching, <br /> We Handle the Rest.
                </h2>
                <p className="text-xl text-gray-400 leading-relaxed max-w-2xl font-medium">
                  Our ecosystem is designed for scalability. We manage high-end video hosting, global payment gateways, and aggressive marketing strategies while you focus on content quality.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-16">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-blue-400 font-black uppercase tracking-widest text-[10px]">
                            <DollarSign size={18} /> Revenue Sharing
                        </div>
                        <p className="text-gray-500 text-[11px] font-black uppercase tracking-tighter leading-relaxed">
                          Competitive 60/40 profit model. Real-time earnings reflected in your secure instructor dashboard.
                        </p>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-purple-400 font-black uppercase tracking-widest text-[10px]">
                            <Globe size={18} /> Worldwide Reach
                        </div>
                        <p className="text-gray-500 text-[11px] font-black uppercase tracking-tighter leading-relaxed">
                          Your courses are distributed globally across 140+ countries with localized pricing support.
                        </p>
                    </div>
                </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-4 bg-white text-black rounded-[3.5rem] p-10 md:p-12 shadow-2xl flex flex-col justify-between">
            <div>
                <h3 className="text-2xl font-[1000] tracking-tighter uppercase leading-none mb-10 italic">Platform <br /> <span className="text-purple-600">Integrity.</span></h3>
                <div className="space-y-6">
                    {[ "Copyright Protection", "High-Fidelity Audio/Video", "Academic Verification", "Student Engagement" ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 text-[11px] font-black uppercase tracking-[0.1em] border-b border-black/5 pb-4">
                            <CheckCircle2 size={18} className="text-purple-600" /> {item}
                        </div>
                    ))}
                </div>
            </div>
            <div className="mt-12 bg-black/5 p-6 rounded-3xl">
                <p className="text-[9px] font-black uppercase text-gray-400 mb-2 tracking-widest">Policy Overview</p>
                <p className="text-[10px] font-bold leading-tight uppercase italic text-gray-500">
                  Accounts found violating quality guidelines are subject to immediate termination.
                </p>
            </div>
          </div>
        </div>
      </div>

      {/* --- FAQ SECTION --- */}
      <div className="max-w-4xl mx-auto px-6 mt-40">
        <div className="text-center mb-20">
          <h2 className="text-xs font-black uppercase tracking-[0.5em] text-blue-500 mb-4 italic">Common Queries</h2>
          <h2 className="text-5xl md:text-7xl font-[1000] tracking-tighter uppercase italic leading-none">
            Frequently Asked <br /> <span className="text-purple-500">Questions.</span>
          </h2>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-[3rem] p-8 md:p-12 backdrop-blur-sm">
          {faqs.map((faq, index) => (
            <FAQItem key={index} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </div>

      {/* --- FINAL CALL TO ACTION --- */}
      <div className="max-w-7xl mx-auto px-6 mt-40">
        <div className="bg-gradient-to-br from-purple-600 via-indigo-700 to-blue-800 rounded-[4rem] p-12 md:p-24 text-center relative overflow-hidden shadow-[0_30px_60px_rgba(79,70,229,0.3)]">
            <Rocket className="absolute -bottom-10 -right-10 text-white/10 rotate-12" size={350} />
            <h2 className="text-4xl md:text-7xl font-[1000] tracking-tighter uppercase italic text-white mb-10 relative z-10 leading-[0.9]">
                Ready to build <br /> your digital empire?
            </h2>
            <Link to="/register" state={{ role: 'teacher' }} className="relative z-10 inline-block bg-white text-black px-14 py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] hover:scale-105 transition-transform active:scale-95 shadow-2xl">
                Apply for Partnership
            </Link>
        </div>
      </div>

    </div>
  );
};

export default BecomeTeacher;