import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { Search, Star, Clock, ArrowUpRight, Zap, BookOpen, Eye, Award, CheckCircle } from 'lucide-react';

// Sample Data remains exactly as you provided
export const coursesData = [
  {
    id: 1,
    title: "Full Stack Mastery: The 2026 Blueprint",
    category: "Development",
    instructor: "Arsalan Khan",
    rating: 4.9,
    students: "12k",
    duration: "45h",
    price: "$89.99",
    img: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800",
    about: "Build AI-driven development, scalable architecture, and the future of web technologies.",
    outcomes: ["Build AI-Powered SaaS", "Master Next.js 16", "Cloud Native AWS", "App Security"],
    curriculum: [
      { week: "01", title: "01: Tech Stack 2026 Overview", lessons: "45:00 MIN" },
      { week: "01", title: "02: Advanced React Patterns", lessons: "30:20 MIN" }
    ]
  },
  {
    id: 2,
    title: "Generative AI & LLM Architecture",
    category: "AI",
    instructor: "Sarah Lynch",
    rating: 5.0,
    students: "8k",
    duration: "32h",
    price: "$129.99",
    img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800",
    about: "Master Large Language Models and integrate Generative AI.",
    outcomes: ["Train Custom LLMs", "Vector Database Setup", "AI Ethics", "Prompt Engineering"],
    curriculum: [{ week: "01", title: "01: Intro to Transformers", lessons: "20:00 MIN" }]
  },
  {
    id: 3,
    title: "Advanced UX: Emotional Design",
    category: "Design",
    instructor: "Elena Gilbert",
    rating: 4.8,
    students: "5k",
    duration: "28h",
    price: "$74.99",
    img: "https://images.unsplash.com/photo-1586717791821-3f44a563dc4c?auto=format&fit=crop&q=80&w=800",
    about: "Learn how to design interfaces that trigger emotional responses.",
    outcomes: ["Psychology", "Micro-interactions", "Empathy Mapping", "Prototyping"],
    curriculum: [{ week: "01", title: "01: Design Psychology Basics", lessons: "12:00 MIN" }]
  },
  {
    id: 4,
    title: "Zero to Hero: Ethical Hacking",
    category: "Cyber Security",
    instructor: "Zain Ahmed",
    rating: 4.9,
    students: "15k",
    duration: "55h",
    price: "$99.99",
    img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800",
    about: "Become a certified ethical hacker.",
    outcomes: ["Network Penetration", "Wireless Hacking", "Malware Analysis"],
    curriculum: [{ week: "01", title: "01: Linux for Hackers", lessons: "40:00 MIN" }]
  }
];

const CoursesPage = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const pageRef = useRef(null);
  const navigate = useNavigate();

  const filters = ['All', 'Development', 'Design', 'AI', 'Cyber Security', 'Business'];

  const filteredCourses = coursesData.filter(course => {
    const matchesFilter = activeFilter === 'All' || course.category === activeFilter;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-text-content > *", {
        x: -50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out"
      });

      gsap.from(".hero-visual-card", {
        scale: 0.9,
        opacity: 0,
        duration: 1,
        ease: "power2.out"
      });

      gsap.fromTo(".course-card",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: "power2.out" }
      );
    }, pageRef);
    return () => ctx.revert();
  }, [activeFilter, searchQuery]);

  return (
    <div ref={pageRef} className="min-h-screen bg-[#050505] text-white pt-32 pb-20 px-4 md:px-8 max-w-full overflow-x-hidden relative">
      {/* Background Accent */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-indigo-600/10 blur-[130px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* --- HERO SECTION --- */}
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16 mb-24">
          
          <div className="hero-text-content flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-8 backdrop-blur-md">
              <BookOpen size={16} className="text-indigo-400" />
              <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-indigo-200">World-Class Course Library</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight uppercase mb-6 leading-[1.1]">
              MASTER THE SKILLS <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                THAT DRIVE THE FUTURE
              </span>
            </h1>

            <p className="text-gray-400 text-lg md:text-xl max-w-xl mb-10 leading-relaxed mx-auto lg:mx-0">
              Transform your career with project-based learning. Learn from 
              industry veterans and gain the certifications that top tech companies trust.
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-10">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-300 bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                    <CheckCircle size={16} className="text-green-500" /> Lifetime Access
                </div>
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-300 bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                    <CheckCircle size={16} className="text-green-500" /> Expert Mentors
                </div>
            </div>

            <div className="relative w-full max-w-xl group mx-auto lg:mx-0">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find a course (e.g. Next.js, AI, UX Design...)"
                className="w-full bg-[#0D0D0D] border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:outline-none focus:border-indigo-500/50 transition-all text-lg shadow-2xl"
              />
            </div>
          </div>

          {/* NEW RELEVANT IMAGE */}
          <div className="flex-1 relative hidden lg:block">
            <div className="hero-visual-card relative z-10 w-full aspect-square rounded-[3rem] overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(79,70,229,0.15)]">
              <img 
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1000" 
                alt="Group of students learning" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/40 to-transparent"></div>
            </div>
            
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-2xl z-20 animate-bounce-slow">
                <p className="text-black font-black text-3xl">50K+</p>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Active Learners</p>
            </div>
          </div>
        </div>

        {/* --- FILTERS --- */}
        <div className="flex flex-wrap gap-3 mb-12 border-b border-white/5 pb-8">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-5 py-2 rounded-xl text-[14px] font-bold uppercase tracking-widest transition-all border ${
                activeFilter === f ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* --- COURSES GRID --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course) => (
            <div key={course.id} className="course-card group relative bg-[#0D0D0D] border border-white/5 rounded-[2.5rem] overflow-hidden transition-all duration-500 hover:border-indigo-500/30">
              <div className="relative aspect-video overflow-hidden">
                <img src={course.img} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 flex items-center justify-center translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                  <button onClick={() => navigate(`/course/${course.id}`)} className="bg-white text-black px-6 py-3 rounded-full flex items-center gap-2 text-[15px] font-black uppercase tracking-tighter hover:bg-indigo-600 hover:text-white transition-colors shadow-2xl">
                    <Eye size={16} /> View Course
                  </button>
                </div>
              </div>

              <div className="p-8 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[14px] font-black text-indigo-400 uppercase tracking-[0.2em]">{course.instructor}</span>
                  <div className="flex items-center gap-1">
                    <Star size={16} fill="#818cf8" className="text-indigo-400" />
                    <span className="text-gray-300 font-bold">{course.rating}</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold leading-tight line-clamp-2 min-h-[3.5rem] tracking-tight">{course.title}</h3>
                <div className="flex items-center gap-4 text-gray-500 text-[13px] border-b border-white/5 pb-4 font-bold uppercase tracking-tighter">
                  <Clock size={14} className="text-indigo-400" /> {course.duration}
                  <Zap size={14} className="text-blue-400" /> {course.students} Students
                </div>
                <div className="pt-2 flex justify-center">
                  <button onClick={() => navigate(`/course/${course.id}`)} className="text-[15px] font-black uppercase tracking-widest flex items-center gap-2 text-white group-hover:text-indigo-400 transition-colors">
                    Enroll Now <ArrowUpRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <style>{`
        @keyframes bounce-slow {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
            animation: bounce-slow 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default CoursesPage;