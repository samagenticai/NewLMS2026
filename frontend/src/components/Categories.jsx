import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { categories } from '../data/dummyData';
import { ArrowRight, Sparkles, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const categoryImages = {
  "Graphic Design": "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1000&q=80",
  "Web Development": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80",
  "Design": "https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?auto=format&fit=crop&w=1000&q=80",
  "Marketing": "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1000&q=80",
  "Business": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80",
  "Photography": "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1000&q=80",
  "AI & Machine Learning": "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80",
  "Cyber Security": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80",
};

export default function Categories() {
  const navigate = useNavigate();
  const [isHovering, setIsHovering] = useState(false);
  
  const allCategories = [
    ...categories,
    { id: 'new-1', name: 'AI & Machine Learning' },
    { id: 'new-2', name: 'Cyber Security' }
  ];

  // Infinite loop ke liye double array
  const duplicatedCategories = [...allCategories, ...allCategories];

  const handleCategoryClick = (categoryName) => {
    // Navigate to courses page with category filter
    navigate(`/courses?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <section id="categories" className="relative py-24 bg-[#020205] overflow-hidden">
      
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          
          {/* --- LEFT SIDE: STATIC CONTENT --- */}
          <div className="w-full lg:w-1/3 z-20 bg-[#020205]">
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="text-purple-500 w-6 h-6 animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-[0.4em] text-purple-500">Mastery Hub</span>
            </div>
            
            <h3 className="text-5xl md:text-7xl font-[1000] text-white tracking-tighter leading-[0.85] mb-8">
              CHOOSE <br />
              <span className="text-white opacity-20">YOUR</span> <br />
              FUTURE.
            </h3>
            
            <p className="text-gray-400 text-lg font-medium leading-relaxed mb-10 max-w-sm">
              Stop settling for basic tutorials. Enter a world of deep-learning curated by experts.
            </p>

            <div className="flex items-center gap-4 text-purple-400 font-bold uppercase tracking-widest text-xs">
                Auto-scanning catalog <ChevronRight size={16} className="animate-bounce" />
            </div>
          </div>

          {/* --- RIGHT SIDE: PAUSE & PLAY ANIMATION --- */}
          <div className="w-full lg:w-2/3 relative">
            <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#020205] to-transparent z-10" />
            <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#020205] to-transparent z-10" />

            <div className="flex overflow-hidden">
              <motion.div 
                className="flex gap-6"
                animate={{ 
                  x: isHovering ? "0%" : ["0%", "-10%", "-20%", "-30%", "-40%", "-50%"]
                }}
                transition={{ 
                  duration: 20,
                  repeat: isHovering ? 0 : Infinity,
                  ease: "easeInOut",
                  times: [0, 0.1, 0.25, 0.5, 0.75, 1],
                  repeatDelay: 1
                }}
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
              >
                {duplicatedCategories.map((category, index) => (
                  <div
                    key={index}
                    onClick={() => handleCategoryClick(category.name)}
                    className="min-w-[300px] md:min-w-[380px] h-[500px] relative rounded-[3rem] overflow-hidden border border-white/5 bg-[#0a0a0f] group flex-shrink-0 cursor-pointer hover:border-purple-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20"
                    style={{ pointerEvents: 'auto' }}
                  >
                    <img 
                      src={categoryImages[category.name] || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"} 
                      alt={category.name}
                      className="absolute inset-0 w-full h-full object-cover grayscale opacity-30 group-hover:scale-110 group-hover:grayscale-0 group-hover:opacity-60 transition-all duration-700"
                    />
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020205] via-transparent to-transparent opacity-90" />

                    <div className="absolute inset-0 p-10 flex flex-col justify-between z-20">
                      <div></div>

                      <div>
                        <h4 className="text-3xl font-[1000] text-white tracking-tighter mb-4 leading-none group-hover:text-purple-400 transition-colors">
                          {category.name}
                        </h4>
                        <div className="flex items-center gap-3 text-white/50 text-[10px] font-black uppercase tracking-widest">
                          View Track <ArrowRight size={14} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}