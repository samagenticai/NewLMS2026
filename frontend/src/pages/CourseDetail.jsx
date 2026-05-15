import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Clock, Users, Star, Play, Users2, AlertCircle, Video } from 'lucide-react';
import AuthContext from '../context/AuthContext';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [completedVideos, setCompletedVideos] = useState([]);

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/course/${id}`);
      setCourse(response.data);
      console.log('Fetched Course Data:', response.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading course');
      console.error('Error fetching course:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEmbedUrl = (url) => {
    if (!url) return '';
    try {
      if (url.includes('youtube.com/watch?v=')) return url.replace('watch?v=', 'embed/');
      if (url.includes('youtu.be/')) return 'https://www.youtube.com/embed/' + url.split('youtu.be/')[1];
      if (url.includes('vimeo.com/')) return 'https://player.vimeo.com/video/' + url.split('/').pop();
    } catch (e) { }
    return url;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mb-4" />
          <p className="text-white text-lg">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-6">
        <div className="text-center bg-[#111] border border-white/10 rounded-xl p-8 max-w-md">
          <AlertCircle className="mx-auto mb-4 text-red-400" size={48} />
          <p className="text-red-400 text-lg mb-4">{error || 'Course not found'}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Hooks moved to top level

  const primaryVideo = course.videoUrl || course.previewVideos?.[0];
  const secondaryVideo = course.secondaryVideoUrl || course.previewVideos?.[1];
  const allVideos = [primaryVideo, secondaryVideo].filter(Boolean);

  const handleVideoEnd = (index) => {
    if (!completedVideos.includes(index)) {
      setCompletedVideos([...completedVideos, index]);
    }
  };

  const VideoPlayer = ({ url, title, index, isPrimary = false }) => {
    if (!url) return null;
    const isFile = /\.(mp4|webm|ogg)$/i.test(url);
    const embedUrl = getEmbedUrl(url);

    return (
      <div className="w-full h-full bg-black flex items-center justify-center">
        {isFile ? (
          <video
            src={url}
            controls
            autoPlay={isPrimary}
            className="w-full h-full object-contain"
            onEnded={() => handleVideoEnd(index)}
          />
        ) : (
          <div className="w-full h-full relative">
            <iframe
              src={embedUrl}
              className="w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={title}
            />
            {/* Overlay button to manually mark as finished for YouTube embeds */}
            {index === 0 && !completedVideos.includes(0) && (
              <button
                onClick={() => handleVideoEnd(0)}
                className="absolute bottom-4 right-4 bg-blue-600/80 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold backdrop-blur-md transition-all z-20"
              >
                Mark as Finished
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const avgRating = course.reviews?.length
    ? (course.reviews.reduce((s, r) => s + r.rating, 0) / course.reviews.length).toFixed(1)
    : null;

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-[#0a0a0a] border-b border-white/10 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <h1 className="text-lg font-bold truncate max-w-md">{course.title}</h1>
          <div className="w-20" />
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Side - Video Player Area */}
          <div className="lg:col-span-2">
            {allVideos.length > 0 ? (
              <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden aspect-video relative group shadow-2xl mb-8 max-h-[400px]">
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-widest border border-white/10">
                  <Play size={12} fill="currentColor" className="text-blue-400" />
                  Now Playing: {activeVideoIndex === 0 ? 'Primary Demo' : 'Secondary Demo'}
                </div>
                <VideoPlayer
                  url={allVideos[activeVideoIndex]}
                  title={`${course.title} Demo ${activeVideoIndex + 1}`}
                  index={activeVideoIndex}
                  isPrimary={true}
                />
              </div>
            ) : (
              <div className="bg-[#111] border border-white/10 rounded-3xl overflow-hidden aspect-video mb-8 relative group shadow-2xl flex flex-col items-center justify-center text-white/20">
                <Play size={64} className="mb-4 opacity-10" />
                <p className="text-lg font-bold uppercase tracking-widest">No demo lectures available</p>
              </div>
            )}

            {/* Course Title and Description */}
            <div className="space-y-6">
              <div className="bg-[#111] border border-white/10 rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-blue-400 font-bold mb-2">
                      {course.category || 'Course'}
                    </p>
                    <h2 className="text-3xl font-black mb-2">{course.title}</h2>
                  </div>
                  {avgRating && (
                    <div className="flex items-center gap-2 bg-white/5 rounded-lg px-4 py-2 border border-white/10">
                      <Star size={18} className="text-yellow-400" fill="currentColor" />
                      <span className="font-bold">{avgRating}</span>
                    </div>
                  )}
                </div>
                <p className="text-white/70 leading-relaxed text-lg">{course.description}</p>
              </div>

              {/* Key Features */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {course.schedule?.length > 0 && (
                  <div className="bg-[#111] border border-white/10 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Clock size={16} className="text-blue-400" />
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Sessions</span>
                    </div>
                    <p className="text-2xl font-black">{course.schedule.length}</p>
                  </div>
                )}

                {(course.enrollments || 0) > 0 && (
                  <div className="bg-[#111] border border-white/10 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Users2 size={16} className="text-green-400" />
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Enrolled</span>
                    </div>
                    <p className="text-2xl font-black">{course.enrollments}</p>
                  </div>
                )}

                <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-[10px] uppercase tracking-widest text-blue-300 font-bold">Price</span>
                  </div>
                  <p className="text-2xl font-black">${course.price}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Video Playlist & Teacher Info */}
          <div className="space-y-6">
            {/* Video Playlist (Sidebar) */}
            {allVideos.length > 1 && (
              <div className="bg-[#111] border border-white/10 rounded-xl p-6 shadow-xl">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black mb-4 flex items-center gap-2">
                  <Video size={14} className="text-blue-500" /> Demo Lectures
                </h3>
                <div className="space-y-3">
                  {allVideos.map((vid, idx) => {
                    const isLocked = idx > 0 && !completedVideos.includes(idx - 1);
                    const isActive = activeVideoIndex === idx;

                    return (
                      <button
                        key={idx}
                        disabled={isLocked}
                        onClick={() => setActiveVideoIndex(idx)}
                        className={`w-full flex items-center gap-4 p-3 rounded-xl border transition-all ${isActive
                          ? 'bg-blue-500/10 border-blue-500/50 text-white'
                          : isLocked
                            ? 'bg-white/[0.02] border-white/5 text-white/20 cursor-not-allowed opacity-50'
                            : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20'
                          }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${isActive ? 'bg-blue-500 text-white' : 'bg-white/10'
                          }`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 text-left">
                          <p className="text-xs font-bold uppercase tracking-tight">
                            {idx === 0 ? 'Primary Demo Video' : 'Secondary Demo Video'}
                          </p>
                          {isLocked && <p className="text-[9px] text-red-500/70 font-bold uppercase">Locked - Finish Previous</p>}
                          {completedVideos.includes(idx) && <p className="text-[9px] text-green-500/70 font-bold uppercase mt-0.5">✓ Completed</p>}
                        </div>
                        {isLocked ? (
                          <Clock size={14} className="opacity-40" />
                        ) : (
                          <Play size={12} fill="currentColor" className={isActive ? 'text-blue-400' : 'opacity-40'} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Teacher Card */}
            <div className="bg-[#111] border border-white/10 rounded-xl p-6 shadow-xl sticky top-24">
              <h3 className="text-sm uppercase tracking-widest text-white/40 font-bold mb-4">Instructor</h3>

              <div className="flex items-center gap-4 mb-6">
                <img
                  src={`https://i.pravatar.cc/100?u=${course.teacher?._id}`}
                  alt={course.teacher?.name}
                  className="w-16 h-16 rounded-full border-2 border-blue-500"
                />
                <div>
                  <p className="font-bold text-white text-lg">{course.teacher?.name || 'Unknown'}</p>
                  <p className="text-[11px] text-white/40 uppercase tracking-widest font-bold">Expert Teacher</p>
                </div>
              </div>

              {course.teacher?.email && (
                <div className="mb-4 pb-4 border-b border-white/10">
                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1">Email</p>
                  <p className="text-sm text-white/80 break-all">{course.teacher.email}</p>
                </div>
              )}

              {/* Enroll Button */}
              <button
                onClick={() => {
                  if (user) {
                    if (user.role === 'student') {
                      navigate(`/student/dashboard?courseId=${id}`);
                    } else {
                      alert('Only students can enroll in courses.');
                    }
                  } else {
                    navigate(`/register?courseId=${id}`);
                  }
                }}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-black font-bold rounded-lg transition-all duration-300 shadow-lg hover:shadow-blue-500/50"
              >
                {user ? (user.role === 'student' ? 'Enroll Now' : 'Cannot Enroll') : 'Register to Enroll'}
              </button>
            </div>

            {/* Course Info */}
            <div className="bg-[#111] border border-white/10 rounded-xl p-6">
              <h3 className="text-sm uppercase tracking-widest text-white/40 font-bold mb-4">About This Course</h3>
              <div className="space-y-3 text-sm">
                {course.category && (
                  <div>
                    <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold mb-1">Category</p>
                    <p className="text-white">{course.category}</p>
                  </div>
                )}
                {avgRating && (
                  <div>
                    <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold mb-1">Rating</p>
                    <p className="text-white flex items-center gap-1">
                      {avgRating}
                      <Star size={12} className="text-yellow-400" fill="currentColor" />
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold mb-1">Students</p>
                  <p className="text-white">{course.enrollments || 0} students enrolled</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;