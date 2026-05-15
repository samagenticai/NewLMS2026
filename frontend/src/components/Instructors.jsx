import React from 'react';
import { teachers } from '../data/dummyData';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export default function Instructors() {
  const extendedTeachers = [...teachers, ...teachers]; 

  return (
    <section className="py-24 bg-[#020205] relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
          <div className="text-left">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-[1px] bg-blue-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-500">Expert Mentors</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight">
              World-Class <span className="text-blue-500 italic">Instructors.</span>
            </h2>
          </div>

          <div className="flex gap-3">
            <button className="prev-btn w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
              <ChevronLeft size={20} />
            </button>
            <button className="next-btn w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* --- SWIPER CAROUSEL --- */}
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={24}
          slidesPerView={1}
          loop={true}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          navigation={{ prevEl: '.prev-btn', nextEl: '.next-btn' }}
          pagination={{ clickable: true, dynamicBullets: true }}
          // Taaki cards ki height content ke saath adjust ho sake
          autoHeight={false} 
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
          className="teachers-swiper !pb-20"
        >
          {extendedTeachers.map((teacher, index) => (
            <SwiperSlide key={`${teacher.id}-${index}`} className="!h-auto">
              {/* h-full ensures all cards in a row have the same height */}
              <div className="group bg-[#0d0d12] rounded-[2.5rem] p-8 border border-white/5 hover:border-blue-500/30 transition-all duration-500 h-full flex flex-col">
                
                {/* Top: Avatar & Action */}
                <div className="flex items-center justify-center mb-6 shrink-0">
                  <div className="relative">
                    <img
                      src={teacher.image}
                      alt={teacher.name}
                      className="w-16 h-16 rounded-2xl object-cover border border-white/10 grayscale group-hover:grayscale-0 transition-all duration-500"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-blue-600 p-1 rounded-md">
                      <Star size={10} fill="white" className="text-white" />
                    </div>
                  </div>
                </div>

                {/* Middle: Content Section (flex-grow keeps footer at bottom) */}
                <div className="flex-grow flex flex-col justify-center items-center text-center px-2">
                  <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">
                    {teacher.name}
                  </h3>
                  <p className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-4">
                    {teacher.title}
                  </p>

                  {/* Auto-resizing Description Area (centered) */}
                  <div className="text-gray-400 text-sm leading-relaxed mb-6 overflow-hidden max-w-[22rem]">
                    <p className="group-hover:text-gray-300 transition-colors">
                      {teacher.bio || "Leading expert in modern technology and professional mentorship, helping students achieve their career goals with industry-standard practices."}
                    </p>
                  </div>
                </div>

                {/* Bottom: Stats Section (Hamesha card ke bottom mein rahega) */}
                <div className="grid grid-cols-2 gap-2 mt-auto pt-6 border-t border-white/5 shrink-0">
                  <div className="bg-white/[0.02] rounded-xl p-3 border border-white/5">
                    <span className="text-white font-black text-lg md:text-xl block">{teacher.rating}</span>
                    <p className="text-[12px] text-gray-500 uppercase font-black tracking-tighter">Avg Rating</p>
                  </div>
                  <div className="bg-white/[0.02] rounded-xl p-3 border border-white/5">
                    <span className="text-white font-black text-2xl block">{teacher.courses}+</span>
                    <p className="text-[13px] text-gray-500 uppercase font-black tracking-tighter">Courses</p>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <style>{`
        .swiper-pagination-bullet { background: #3b82f6 !important; opacity: 0.2; }
        .swiper-pagination-bullet-active { opacity: 1; width: 15px !important; border-radius: 5px !important; }
        .teachers-swiper .swiper-slide { height: auto !important; }
      `}</style>
    </section>
  );
}