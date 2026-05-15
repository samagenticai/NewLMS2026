import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Clock, Users, Star, ArrowUpRight, Video, MapPin, Wifi, BookOpen, Eye } from 'lucide-react';
import CourseEnrollmentModal from './CourseEnrollmentModal';
import AuthContext from '../context/AuthContext';

// Category metadata
const CATEGORY_META = {
  'LIVE VIRTUAL': {
    label: 'Live Virtual',
    icon: <Wifi size={18} />,
    color: 'from-blue-500 to-cyan-400',
    badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    description: 'Interactive live sessions with expert teachers via Zoom. Ask questions in real-time.',
  },
  'OFFLINE': {
    label: 'Offline',
    icon: <Video size={18} />,
    color: 'from-purple-500 to-pink-400',
    badge: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    description: 'Pre-recorded video lectures you can watch anytime, anywhere at your own pace.',
  },
  'ON-CAMPUS': {
    label: 'On-Campus',
    icon: <MapPin size={18} />,
    color: 'from-green-500 to-emerald-400',
    badge: 'bg-green-500/20 text-green-400 border-green-500/30',
    description: 'In-person classes at the instructor\'s campus location in your city.',
  },
  'HOME TUITION': {
    label: 'Home Tuition',
    icon: <BookOpen size={18} />,
    color: 'from-orange-500 to-amber-400',
    badge: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    description: 'One-on-one private tutoring sessions at the comfort of your own home.',
  },
};

// Convert YouTube/Vimeo URL to embed URL
const getEmbedUrl = (url) => {
  if (!url) return '';
  try {
    if (url.includes('youtube.com/watch?v=')) return url.replace('watch?v=', 'embed/');
    if (url.includes('youtu.be/')) return 'https://www.youtube.com/embed/' + url.split('youtu.be/')[1];
    if (url.includes('vimeo.com/')) return 'https://player.vimeo.com/video/' + url.split('/').pop();
  } catch (e) {}
  return url;
};

// Convert category name to URL-friendly format
const getCategoryPath = (categoryName) => {
  const mapping = {
    'LIVE VIRTUAL': 'live-virtual',
    'OFFLINE': 'offline',
    'ON-CAMPUS': 'on-campus',
    'HOME TUITION': 'home-tuition'
  };
  return mapping[categoryName] || categoryName.toLowerCase().replace(/\s+/g, '-');
};

// Reusable course card component
const CourseCard = ({ course, onEnroll, isLoggedIn, navigate }) => {
  const [activeVideo, setActiveVideo] = useState(0);
  const previews = course.previewVideos?.slice(0, 2) || [];
  const avgRating = course.reviews?.length
    ? (course.reviews.reduce((s, r) => s + r.rating, 0) / course.reviews.length).toFixed(1)
    : null;
  const enrollCount = course.enrollments || 0;

  const handleEnrollClick = () => {
    // Navigate to course detail page for everyone
    // (Login required only when trying to enroll)
    navigate(`/course/${course._id}`);
  };

  return (
    <div className="bg-[#111] border border-white/10 rounded-[1.5rem] overflow-hidden hover:border-white/20 hover:shadow-2xl hover:shadow-black/50 transition-all duration-300 group flex flex-col">
      {/* Media Section */}
      <div className="relative h-52 bg-[#0a0a0a] overflow-hidden">
        {previews.length > 0 ? (
          <>
            {previews.map((url, i) => {
              const isFile = /\.(mp4|webm|ogg)$/i.test(url);
              const embedUrl = getEmbedUrl(url);
              return (
                <div
                  key={i}
                  className={`absolute inset-0 transition-opacity duration-500 ${activeVideo === i ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                >
                  {isFile ? (
                    <video src={url} controls className="w-full h-full object-cover group-hover:brightness-75 transition-all duration-300" />
                  ) : (
                    <iframe
                      src={embedUrl}
                      className="w-full h-full group-hover:brightness-75 transition-all duration-300"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={`${course.title} preview ${i + 1}`}
                    />
                  )}
                </div>
              );
            })}
            {/* Video switcher */}
            {previews.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                {previews.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveVideo(i)}
                    className={`w-2 h-2 rounded-full transition-all ${activeVideo === i ? 'bg-white scale-125' : 'bg-white/40 hover:bg-white/70'}`}
                  />
                ))}
              </div>
            )}
          </>
        ) : course.thumbnail ? (
          <img
            src={`http://localhost:5000/uploads/${course.thumbnail}`}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-75 transition-all duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/20 text-6xl font-black group-hover:brightness-75 transition-all duration-300">
            {course.title?.charAt(0) || '?'}
          </div>
        )}

        {/* Overlay on Hover */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-30" />

        {/* Button Slides Up from Bottom on Hover */}
        <div className="absolute inset-0 flex items-end justify-center z-40 pointer-events-none group-hover:pointer-events-auto pb-8">
          <button
            onClick={handleEnrollClick}
            className="relative px-8 py-3 bg-gradient-to-r from-blue-400 to-cyan-400 hover:from-blue-500 hover:to-cyan-500 text-black font-bold rounded-xl transition-all duration-500 shadow-2xl hover:shadow-blue-400/60 flex items-center gap-2.5 group/btn pointer-events-auto text-sm uppercase tracking-wider backdrop-blur-sm transform translate-y-24 group-hover:translate-y-0"
          >
            <Eye size={18} />
            <span>View Course</span>
          </button>
        </div>

        {/* Rating badge */}
        {avgRating && (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-black/70 backdrop-blur-md text-yellow-400 text-xs font-bold px-2.5 py-1 rounded-full border border-yellow-500/30">
            <Star size={11} fill="currentColor" />
            {avgRating}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1">
        {/* Teacher name */}
        <p className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-2">
          {course.teacher?.name || 'Unknown'}
        </p>

        {/* Title */}
        <h3 className="text-white font-bold text-[15px] leading-snug mb-3 line-clamp-2 flex-1">
          {course.title}
        </h3>

        {/* Meta row */}
        <div className="flex items-center gap-4 text-white/40 text-[11px] uppercase tracking-wide font-semibold mb-4">
          {course.schedule?.length > 0 && (
            <span className="flex items-center gap-1">
              <Clock size={11} /> {course.schedule.length} SESSIONS
            </span>
          )}
          {enrollCount > 0 && (
            <span className="flex items-center gap-1">
              <Users size={11} /> {enrollCount} STUDENTS
            </span>
          )}
        </div>

        {/* Price + Enroll */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/10">
          <span className="text-white font-black text-lg">${course.price}</span>
          <button
            onClick={handleEnrollClick}
            className="flex items-center gap-1.5 text-white font-bold text-[12px] uppercase tracking-wider hover:text-blue-400 transition-colors group/enroll bg-transparent border-none cursor-pointer"
          >
            ENROLL NOW
            <ArrowUpRight size={15} className="group-hover/enroll:translate-x-0.5 group-hover/enroll:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Main reusable page component
const CategoryCoursePage = ({ categoryKey }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showEnrollmentModal, setShowEnrollmentModal] = useState(false);

  const meta = CATEGORY_META[categoryKey] || {};

  // Handle opening enrollment modal (only for logged-in users)
  const handleEnroll = (course) => {
    setSelectedCourse(course);
    setShowEnrollmentModal(true);
  };

  const handleCloseModal = () => {
    setShowEnrollmentModal(false);
    setSelectedCourse(null);
  };

  // Check if user logs in after being redirected from login page
  useEffect(() => {
    if (user && showEnrollmentModal === false) {
      const params = new URLSearchParams(window.location.search);
      const courseId = params.get('courseId');
      
      if (courseId) {
        const course = courses.find(c => c._id === courseId);
        if (course) {
          handleEnroll(course);
          // Clear the URL params
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    }
  }, [user, courses]);

  useEffect(() => {
    setLoading(true);
    // Encode the category for the URL (handles spaces, hyphens, etc.)
    const encodedCat = encodeURIComponent(categoryKey);
    axios
      .get(`/course/by-category/${encodedCat}`)
      .then((res) => setCourses(res.data || []))
      .catch((err) => console.error('Error fetching courses:', err))
      .finally(() => setLoading(false));
  }, [categoryKey]);

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      {/* Hero Banner */}
      <div className={`pt-32 pb-16 px-8 bg-gradient-to-b from-[#0e0e0e] to-[#080808] relative overflow-hidden`}>
        {/* Glow orbs */}
        <div className={`absolute -top-20 -left-20 w-96 h-96 bg-gradient-to-br ${meta.color} opacity-10 blur-[120px] rounded-full pointer-events-none`} />
        <div className={`absolute top-10 right-1/4 w-72 h-72 bg-gradient-to-br ${meta.color} opacity-5 blur-[100px] rounded-full pointer-events-none`} />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className={`inline-flex items-center gap-2 text-sm font-bold px-4 py-1.5 rounded-full border mb-6 ${meta.badge}`}>
            {meta.icon}
            {meta.label}
          </div>
          <h1 className="text-5xl md:text-7xl font-black italic uppercase tracking-tight mb-4">
            {meta.label}
            <br />
            <span className={`text-transparent bg-clip-text bg-gradient-to-r ${meta.color}`}>Courses</span>
          </h1>
          <p className="text-white/50 text-lg max-w-xl mt-4">{meta.description}</p>
        </div>
      </div>

      {/* Course Grid */}
      <div className="max-w-7xl mx-auto px-8 pb-20">
        <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
          <p className="text-white/40 text-sm font-medium">
            {loading ? 'Fetching courses...' : `${courses.length} course${courses.length !== 1 ? 's' : ''} found`}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-[#111] border border-white/5 rounded-[1.5rem] h-80 animate-pulse" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-32">
            <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center bg-gradient-to-br ${meta.color} opacity-20 mb-6`}>
              {meta.icon && React.cloneElement(meta.icon, { size: 36 })}
            </div>
            <h3 className="text-2xl font-bold text-white/30 mb-2">No Courses Yet</h3>
            <p className="text-white/20 text-sm">Be the first to enroll when a teacher publishes a {meta.label} course!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {courses.map((course) => (
              <CourseCard 
                key={course._id} 
                course={course} 
                onEnroll={handleEnroll}
                isLoggedIn={!!user}
                navigate={navigate}
              />
            ))}
          </div>
        )}
      </div>

      {/* Enrollment Modal */}
      {showEnrollmentModal && selectedCourse && (
        <CourseEnrollmentModal
          course={selectedCourse}
          onClose={handleCloseModal}
          onSuccess={handleCloseModal}
        />
      )}
    </div>
  );
};

export default CategoryCoursePage;
