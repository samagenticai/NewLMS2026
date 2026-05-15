import React, { useState, useEffect } from 'react';
import { reviews } from '../data/dummyData';
import { Star, Quote, MoveRight } from 'lucide-react';
import { motion } from 'framer-motion';

// --- Counter Component ---
const AnimatedCounter = ({ end, duration = 2000, decimals = 0 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const currentCount = progress * end;
      setCount(decimals > 0 ? currentCount.toFixed(decimals) : Math.floor(currentCount));
      if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }, [end, duration, decimals]);
  return <>{count}</>;
};

export default function StudentReviews() {
  return (
    <section className="py-32 bg-[#020205] text-white relative overflow-hidden">
      
      {/* --- Abstract Background --- */}
      <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 relative z-10">
        
        {/* --- HEADER: Side-by-Side Style --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-24 gap-8">
          <div className="max-w-2xl">
            <h2 className="text-7xl md:text-9xl font-black tracking-tighter leading-[0.8] mb-6">
              REAL <br />
              <span className="text-blue-500">VOICES.</span>
            </h2>
            <p className="text-gray-500 text-lg uppercase font-bold tracking-widest border-l-4 border-blue-600 pl-6">
              Hear it directly from the students <br /> who changed their lives.
            </p>
          </div>
          
          <div className="flex flex-col items-end">
            <div className="text-8xl font-black text-white/5 leading-none select-none">10K+</div>
            <p className="text-blue-500 font-black text-xs uppercase tracking-[0.5em]">Global Community</p>
          </div>
        </div>

        {/* --- NEW UI: MASONRY STYLE CARDS --- */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
          {reviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="break-inside-avoid relative group p-[1px] rounded-[2rem] overflow-hidden bg-gradient-to-br from-white/10 to-transparent hover:from-blue-500/50 transition-all duration-500"
            >
              <div className="bg-[#0a0a0f] rounded-[2rem] p-8 h-full relative z-10">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} fill={i < review.rating ? "#3b82f6" : "none"} className={i < review.rating ? "text-blue-500" : "text-gray-800"} />
                    ))}
                  </div>
                  <Quote size={32} className="text-white/5 group-hover:text-blue-500/20 transition-all duration-500" />
                </div>

                <p className="text-gray-300 text-xl leading-relaxed font-medium mb-10">
                  "{review.review}"
                </p>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/5 group-hover:border-blue-500/50 transition-all">
                    <img src={review.image} alt={review.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white tracking-tight">{review.name}</h4>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest italic">Verified Graduate</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>



      </div>
    </section>
  );
}