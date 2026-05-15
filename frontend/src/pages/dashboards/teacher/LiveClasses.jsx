import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LiveClasses = ({ user, activeCategory }) => {
  const [liveClasses, setLiveClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    description: '',
    date: '',
    time: '',
    duration: 60
  });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchLiveClasses();
    fetchCourses();
  }, [activeCategory]);

  const fetchLiveClasses = async () => {
    try {
      const res = await axios.get(`/live-class/my`);
      setLiveClasses(res.data);
    } catch (err) {
      console.error('Error fetching live classes:', err);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await axios.get(`/course/my-courses`);
      setCourses(res.data);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.courseId || !formData.title || !formData.date || !formData.time) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      
      // Combine date and time to create scheduledAt
      const scheduledAt = new Date(`${formData.date}T${formData.time}`).toISOString();

      const submitData = {
        courseId: formData.courseId,
        title: formData.title,
        description: formData.description,
        scheduledAt,
        duration: parseInt(formData.duration)
      };

      const res = await axios.post('/live-class', submitData);
      
      setSuccessMessage('✓ Live class scheduled with Zoom! Link generated automatically.');
      setTimeout(() => setSuccessMessage(''), 3000);
      
      setFormData({
        courseId: '',
        title: '',
        description: '',
        date: '',
        time: '',
        duration: 60
      });
      setShowForm(false);
      fetchLiveClasses();
    } catch (err) {
      alert(`Error: ${err.response?.data?.error || err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const deleteLiveClass = async (classId) => {
    if (window.confirm('Are you sure? This will delete the Zoom meeting as well.')) {
      try {
        await axios.delete(`/live-class/${classId}`);
        setLiveClasses(liveClasses.filter(c => c._id !== classId));
        alert('Live class deleted successfully!');
      } catch (err) {
        alert('Error deleting live class');
      }
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Live Classes</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancel' : '+ Schedule Class'}
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
          {successMessage}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow p-8 border border-gray-200">
          <h3 className="text-xl font-semibold mb-6 text-gray-900">Schedule New Live Class</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Course */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Course <span className="text-red-500">*</span>
                </label>
                <select
                  name="courseId"
                  value={formData.courseId}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>{course.title}</option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., JavaScript Basics - Session 1"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                <select
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="30">30 Minutes</option>
                  <option value="60">60 Minutes</option>
                  <option value="90">90 Minutes</option>
                  <option value="120">120 Minutes</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Add any additional details about the class..."
                rows="3"
              />
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
              ℹ️ Zoom meeting link will be automatically generated when you create the class. Students will receive the link and can join from the dashboard.
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition"
            >
              {loading ? 'Creating Live Class...' : 'Create Live Class with Zoom'}
            </button>
          </form>
        </div>
      )}

      {/* Live Classes Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {liveClasses.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            <p className="text-lg">No live classes scheduled yet</p>
            <p className="text-sm text-gray-400 mt-1">Click "Schedule Class" to create one</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Title</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Course</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Scheduled</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Zoom Link</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {liveClasses.map(liveClass => {
                  const scheduledDate = new Date(liveClass.scheduledAt);
                  const dateStr = scheduledDate.toLocaleDateString();
                  const timeStr = scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  
                  return (
                    <tr key={liveClass._id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{liveClass.title}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{liveClass.course?.title}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{dateStr} {timeStr}</td>
                      <td className="px-6 py-4 text-sm">
                        {liveClass.zoomLink ? (
                          <div className="flex items-center gap-2">
                            <a
                              href={liveClass.zoomLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline text-xs truncate max-w-xs"
                              title={liveClass.zoomLink}
                            >
                              Join Meeting
                            </a>
                            <button
                              onClick={() => copyToClipboard(liveClass.zoomLink)}
                              className="text-gray-500 hover:text-gray-700 text-xs"
                              title="Copy link"
                            >
                              📋
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">Generating...</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm space-x-2">
                        <button
                          onClick={() => deleteLiveClass(liveClass._id)}
                          className="bg-red-600 text-white py-1 px-3 rounded hover:bg-red-700 text-xs transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveClasses;
