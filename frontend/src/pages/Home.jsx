import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    axios.get('/course')
      .then(res => setCourses(res.data.slice(0, 6)))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-11">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-2xl font-bold mb-1.5">Learn Skills Online</h1>
          <p className="text-sm mb-5">Master new skills with our expert teachers</p>
          <Link to="/courses" className="bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-lg text-sm font-semibold">
            Browse Courses
          </Link>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-9">
        <div className="container mx-auto px-6">
          <h2 className="text-lg font-bold text-center mb-6">Featured Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {courses.map(course => (
              <div key={course._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <img src={`/uploads/${course.thumbnail}`} alt={course.title} className="w-full h-32 object-cover" />
                <div className="p-3">
                  <h3 className="text-sm font-semibold mb-1.5">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-1.5">By {course.teacher.name}</p>
                  <p className="text-base font-bold text-blue-600 mb-2">${course.price}</p>
                  <Link to={`/course/${course._id}`} className="bg-blue-600 text-white px-2.5 py-1.5 rounded text-sm hover:bg-blue-700">
                    View Course
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-9 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-lg font-bold text-center mb-6">Popular Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="text-center">
              <div className="bg-blue-100 w-18 h-18 rounded-full mx-auto mb-2 flex items-center justify-center">
                <span className="text-xl">💻</span>
              </div>
              <h3 className="text-sm font-semibold">Web Development</h3>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 w-18 h-18 rounded-full mx-auto mb-2 flex items-center justify-center">
                <span className="text-xl">🎨</span>
              </div>
              <h3 className="text-sm font-semibold">Graphic Design</h3>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-18 h-18 rounded-full mx-auto mb-2 flex items-center justify-center">
                <span className="text-xl">📈</span>
              </div>
              <h3 className="text-sm font-semibold">Marketing</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-9 bg-gray-100">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white border border-gray-200 rounded-3xl p-5 md:p-7 shadow-lg relative overflow-hidden group">
            <div className="absolute -top-15 -left-15 w-30 h-30 bg-blue-100 blur-[50px] group-hover:bg-blue-200 transition-all duration-700" />
            
            <div className="relative z-10">
              <h3 className="text-lg font-bold italic uppercase tracking-tighter mb-1.5 text-gray-900">Send us a message</h3>
              <p className="text-gray-600 text-sm mb-5">Fill out the form below and we'll get back to you within 24 hours.</p>

              <form className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                  <label className="text-[7px] font-black uppercase tracking-widest text-gray-700 ml-2">Full Name *</label>
                  <input type="text" placeholder="Your full name" className="w-full bg-gray-50 border border-gray-300 rounded-2xl py-2 px-3 focus:outline-none focus:border-blue-500 transition-all placeholder:text-gray-400 text-xs text-gray-900" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[7px] font-black uppercase tracking-widest text-gray-700 ml-2">Email Address *</label>
                  <input type="email" placeholder="your.email@example.com" className="w-full bg-gray-50 border border-gray-300 rounded-2xl py-2 px-3 focus:outline-none focus:border-blue-500 transition-all placeholder:text-gray-400 text-xs text-gray-900" />
                </div>
              </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[7px] font-black uppercase tracking-widest text-gray-700 ml-2">Company Name</label>
                    <input type="text" placeholder="Your company name" className="w-full bg-gray-50 border border-gray-300 rounded-2xl py-2 px-3 focus:outline-none focus:border-blue-500 transition-all placeholder:text-gray-400 text-xs text-gray-900" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[7px] font-black uppercase tracking-widest text-gray-700 ml-2">Phone Number</label>
                    <input type="text" placeholder="Your phone number" className="w-full bg-gray-50 border border-gray-300 rounded-2xl py-2 px-3 focus:outline-none focus:border-blue-500 transition-all placeholder:text-gray-400 text-xs text-gray-900" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[7px] font-black uppercase tracking-widest text-gray-700 ml-2">Message *</label>
                  <textarea rows="3" placeholder="Tell us about your project and how we can help..." className="w-full bg-gray-50 border border-gray-300 rounded-[2rem] py-2 px-3 focus:outline-none focus:border-blue-500 transition-all placeholder:text-gray-400 text-xs resize-none text-gray-900"></textarea>
                </div>

                <button type="submit" className="group/btn relative w-full px-5 py-2 bg-blue-600 hover:bg-blue-700 overflow-hidden rounded-2xl border border-blue-600 transition-all duration-300 shadow-md hover:shadow-lg mt-2 text-white font-semibold">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Send Message</span>
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </div>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-5">
        <div className="container mx-auto px-6 text-center">
          <p className="text-sm">&copy; 2026 LMS Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;