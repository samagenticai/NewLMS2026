import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [category, setCategory] = useState('');

  useEffect(() => {
    axios.get('/course')
      .then(res => {
        setCourses(res.data);
        setFilteredCourses(res.data);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (category) {
      setFilteredCourses(courses.filter(course => course.category === category));
    } else {
      setFilteredCourses(courses);
    }
  }, [category, courses]);

  const categories = ['LIVE VIRTUAL', 'OFFLINE', 'ON-CAMPUS', 'HOME TUITION', 'Web Development', 'Graphic Design', 'Marketing'];

  // Helper function to extract embed URL for YouTube/Vimeo
  const getEmbedUrl = (url) => {
    if (!url) return '';
    try {
      // YouTube
      if (url.includes('youtube.com/watch?v=')) {
        return url.replace('watch?v=', 'embed/');
      }
      if (url.includes('youtu.be/')) {
        return url.replace('youtu.be/', 'youtube.com/embed/');
      }
      // Vimeo
      if (url.includes('vimeo.com/')) {
        const id = url.split('/').pop();
        return `https://player.vimeo.com/video/${id}`;
      }
    } catch (e) {
      return url;
    }
    return url;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-14">
      <div className="container mx-auto px-8">
        <h1 className="text-2xl font-bold text-center mb-8">All Courses</h1>

        {/* Category Filter */}
        <div className="mb-5.5 text-center">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-2.5 py-1.5 border border-gray-300 rounded-md text-sm"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredCourses.map(course => (
            <div key={course._id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
              {/* If no videos, fallback to thumbnail */}
              {(!course.previewVideos || course.previewVideos.length === 0) ? (
                <div className="relative h-48 bg-gray-200">
                   <img src={course.thumbnail ? `http://localhost:5000/uploads/${course.thumbnail}` : 'https://placehold.co/600x400?text=No+Thumbnail'} alt={course.title} className="w-full h-full object-cover" />
                   <div className="absolute top-3 right-3 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">{course.category}</div>
                </div>
              ) : (
                <div className="flex overflow-x-auto snap-x snap-mandatory">
                  {/* Show up to 2 preview videos */}
                  {course.previewVideos.slice(0, 2).map((vidUrl, index) => {
                    const isVideoFile = vidUrl.match(/\.(mp4|webm|ogg)$/i);
                    const embedUrl = getEmbedUrl(vidUrl);
                    
                    return (
                      <div key={index} className="min-w-full relative h-48 snap-center bg-black">
                        {isVideoFile ? (
                          <video src={vidUrl} controls className="w-full h-full object-cover" />
                        ) : (
                          <iframe 
                            src={embedUrl} 
                            className="w-full h-full" 
                            frameBorder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowFullScreen
                            title={`${course.title} Preview ${index + 1}`}
                          ></iframe>
                        )}
                        {index === 0 && <div className="absolute top-3 right-3 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg pointer-events-none">{course.category}</div>}
                        {course.previewVideos.length > 1 && (
                           <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm pointer-events-none">
                             Video {index + 1} / {course.previewVideos.slice(0, 2).length}
                           </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{course.title}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{course.description || "Learn exactly what you need with our expert instructors."}</p>
                
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                     <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold uppercase">
                        {course.teacher?.name ? course.teacher.name.charAt(0) : 'T'}
                     </div>
                     <span className="font-medium">{course.teacher?.name || 'Unknown Instructor'}</span>
                  </div>
                  <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">
                    ${course.price}
                  </p>
                </div>
                
                <Link to={`/course/${course._id}`} className="block w-full text-center bg-gray-900 text-white font-semibold py-3 rounded-xl hover:bg-gray-800 transition-colors shadow-md hover:shadow-lg">
                  View Course Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Courses;