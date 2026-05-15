import React from 'react';

const DashboardLogo = ({ isExpanded, role = 'student' }) => {
  // Map roles to distinct colors or styles if needed
  const roleColors = {
    student: 'from-blue-600 to-purple-600',
    teacher: 'from-purple-600 to-pink-600',
    admin: 'from-red-600 to-orange-600',
  };

  const currentGradient = roleColors[role] || roleColors.student;

  return (
    <div className="flex items-center gap-3 overflow-hidden transition-all duration-300">
      {/* Unique Abstract Icon */}
      <div className={`relative min-w-[40px] h-10 bg-gradient-to-br ${currentGradient} rounded-xl flex items-center justify-center shadow-lg shadow-black/20 group`}>
        {/* Animated Background Effect */}
        <div className="absolute inset-0 bg-white/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Main Logo Icon ("N" for Netrider) */}
        <div className="relative text-xl font-black italic text-white transform group-hover:scale-110 transition-transform duration-500 select-none">
          N
        </div>

        {/* Small Accent Dot */}
        <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-white rounded-full animate-pulse shadow-[0_0_5px_white]" />
      </div>

      {/* Text Branding (Visible only when sidebar is expanded) */}
      <div className={`flex flex-col transition-all duration-300 ${isExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10 pointer-events-none'}`}>
        <span className="font-extrabold text-xl tracking-tight text-white uppercase italic leading-none">
          Net<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 pr-1">rider</span>
        </span>
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mt-0.5 leading-none">
          LMS Platform
        </span>
      </div>
    </div>
  );
};

export default DashboardLogo;
