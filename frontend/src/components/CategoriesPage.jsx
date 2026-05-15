import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
// gsap import removed, animations disabled
import { 
  Video, PlayCircle, School, Home, 
  ArrowUpRight, CheckCircle, Monitor, Sparkles
} from 'lucide-react';

const CategoriesPage = () => {
  const pageRef = useRef(null);
  const navigate = useNavigate();

  // animations disabled - no gsap logic
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const modes = [
    {
      title: "Live Virtual",
      subtitle: "Zoom Interactive",
      icon: <Video size={28} />,
      desc: "Connect live with your teacher through Zoom. Real-time Q&A and screen sharing sessions.",
      features: ["Zoom Integration", "Live Interaction", "Session Recording"],
      color: "from-[#8B5CF6] to-[#6366F1]", // Purple Theme
      badge: "Online"
    },
    {
      title: "Offline",
      subtitle: "Recorded Lectures",
      icon: <PlayCircle size={28} />,
      desc: "Access recorded lectures uploaded by teachers through YouTube links anytime.",
      features: ["YouTube Player", "24/7 Access", "Offline Resources"],
      color: "from-[#3B82F6] to-[#2DD4BF]", // Blue Theme
      badge: "Offline"
    },
    {
      title: "On-Campus",
      subtitle: "Physical Hub",
      icon: <School size={28} />,
      desc: "Visit the teacher's campus to join physical lab sessions and face-to-face coaching.",
      features: ["Physical Labs", "Direct Mentoring", "Peer Learning"],
      color: "from-[#EC4899] to-[#8B5CF6]", // Pink-Purple Theme
      badge: "Physical"
    },
    {
      title: "Home Tuition",
      subtitle: "Personal Tutor",
      icon: <Home size={28} />,
      desc: "A professional teacher will visit your home and provide 1-on-1 personalized lectures.",
      features: ["Personal Focus", "Home Visit", "Custom Schedule"],
      color: "from-[#F59E0B] to-[#EF4444]", // Orange-Red Theme
      badge: "Doorstep"
    }
  ];

  return (
    <div ref={pageRef} className="min-h-screen bg-[#121212] text-white pt-36 pb-20 px-6 md:px-16 relative overflow-hidden">
      
      {/* Theme Background Glows - lowered opacity to avoid darkening content */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/5 blur-[150px] rounded-full z-0" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/5 blur-[150px] rounded-full z-0" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* --- SECTION HEADER --- */}
        <div className="mb-20">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-[2px] w-12 bg-gradient-to-r from-purple-500 to-transparent" />
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-purple-400">Select Mode</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase pb-2 overflow-visible">
            Discovery <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500 pr-4">Center</span>
          </h1>
        </div>

        {/* --- MODES BENTO GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {modes.map((mode, i) => (
            <div 
              key={i} 
              className="mode-card group relative flex flex-col bg-[#0A0A0A] border border-white/5 rounded-[2.5rem] p-8 transition-all duration-500 hover:border-purple-500/30 hover:bg-[#0F0F0F] hover:-translate-y-2 shadow-2xl"
            >
              {/* Top Row: Icon & Badge */}
              <div className="flex justify-between items-start mb-10">
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${mode.color} shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-500 text-white`}>
                  {mode.icon}
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest bg-white/5 border border-white/10 px-3 py-1 rounded-full text-gray-500">
                  {mode.badge}
                </span>
              </div>

              {/* Content */}
              <div className="mb-6">
                <p className="text-[9px] font-bold uppercase tracking-widest text-purple-500 mb-1">{mode.subtitle}</p>
                <h3 className="text-2xl font-black italic uppercase tracking-tighter">{mode.title}</h3>
              </div>

              <p className="text-gray-500 text-xs leading-relaxed mb-8 font-medium italic">
                {mode.desc}
              </p>

              {/* Feature Tags */}
              <div className="space-y-3 mb-12 flex-grow">
                {mode.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter text-gray-400">
                    <CheckCircle size={14} className="text-purple-500" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {/* Action Button: Matches your theme button style */}
              <button onClick={() => navigate('/courses')} className="relative group/btn overflow-hidden h-14 w-full rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center transition-all duration-300">
                <div className={`absolute inset-0 bg-gradient-to-r ${mode.color} translate-y-full group-hover/btn:translate-y-0 transition-transform duration-500`} />
                <div className="relative z-10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest group-hover/btn:text-white">
                  Select your course <ArrowUpRight size={16} />
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoriesPage;