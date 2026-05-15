import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Edit2, X, Save } from 'lucide-react';

const VideoLibrary = ({ user, activeCategory }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    price: '',
    videoUrl: '',
    secondaryVideoUrl: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, [activeCategory]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/course/my-courses?category=${activeCategory}`);
      setCourses(res.data);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await axios.delete(`/course/${courseId}`);
        setCourses(courses.filter(c => c._id !== courseId));
        alert('Course deleted successfully!');
      } catch (err) {
        alert('Error deleting course: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const startEdit = (course) => {
    setEditingCourse(course._id);
    setEditFormData({
      title: course.title,
      description: course.description,
      price: course.price,
      videoUrl: course.videoUrl || '',
      secondaryVideoUrl: course.secondaryVideoUrl || ''
    });
  };

  const cancelEdit = () => {
    setEditingCourse(null);
    setEditFormData({ title: '', description: '', price: '', videoUrl: '', secondaryVideoUrl: '' });
  };

  const handleEditChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value
    });
  };

  const saveEdit = async (courseId) => {
    if (!editFormData.title || !editFormData.description || !editFormData.price) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      const data = new FormData();
      data.append('title', editFormData.title);
      data.append('description', editFormData.description);
      data.append('price', editFormData.price);
      data.append('videoUrl', editFormData.videoUrl);
      data.append('secondaryVideoUrl', editFormData.secondaryVideoUrl);

      // Update previewVideos array to keep it in sync
      const previews = [editFormData.videoUrl];
      if (editFormData.secondaryVideoUrl) previews.push(editFormData.secondaryVideoUrl);
      data.append('previewVideos', JSON.stringify(previews));

      await axios.put(`/course/${courseId}`, data);
      
      // Update local state
      setCourses(courses.map(c => 
        c._id === courseId 
          ? { ...c, ...editFormData }
          : c
      ));
      
      setEditingCourse(null);
      alert('Course updated successfully!');
    } catch (err) {
      alert('Error updating course: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">My Courses</h2>
      </div>

      {/* Courses Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Course Title</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Price</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                  Loading courses...
                </td>
              </tr>
            ) : courses.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                  No courses uploaded yet in this category.
                </td>
              </tr>
            ) : (
              courses.map(course => (
                <React.Fragment key={course._id}>
                  <tr className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{course.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">${course.price}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        course.isApproved 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {course.isApproved ? 'Published' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm space-x-2">
                      <button
                        onClick={() => startEdit(course)}
                        className="inline-flex items-center gap-1 bg-blue-600 text-white py-1 px-3 rounded hover:bg-blue-700"
                      >
                        <Edit2 size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => deleteCourse(course._id)}
                        className="inline-flex items-center gap-1 bg-red-600 text-white py-1 px-3 rounded hover:bg-red-700"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </td>
                  </tr>
                  
                  {/* Edit Form Row */}
                  {editingCourse === course._id && (
                    <tr className="bg-gray-50 border-b">
                      <td colSpan="4" className="px-6 py-6">
                        <div className="max-w-2xl">
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Course</h3>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                              <input
                                type="text"
                                name="title"
                                value={editFormData.title}
                                onChange={handleEditChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                              <textarea
                                name="description"
                                value={editFormData.description}
                                onChange={handleEditChange}
                                rows="3"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                                <input
                                  type="number"
                                  name="price"
                                  value={editFormData.price}
                                  onChange={handleEditChange}
                                  step="0.01"
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Primary Demo Video URL (Optional)</label>
                                <input
                                  type="url"
                                  name="videoUrl"
                                  value={editFormData.videoUrl}
                                  onChange={handleEditChange}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Demo Video URL (Optional)</label>
                                <input
                                  type="url"
                                  name="secondaryVideoUrl"
                                  value={editFormData.secondaryVideoUrl}
                                  onChange={handleEditChange}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                            </div>
                            
                            <div className="flex gap-2 pt-2">
                              <button
                                onClick={() => saveEdit(course._id)}
                                disabled={saving}
                                className="inline-flex items-center gap-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 disabled:bg-gray-400"
                              >
                                <Save size={16} />
                                {saving ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                onClick={cancelEdit}
                                className="inline-flex items-center gap-1 bg-gray-600 text-white py-2 px-4 rounded hover:bg-gray-700"
                              >
                                <X size={16} />
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VideoLibrary;
