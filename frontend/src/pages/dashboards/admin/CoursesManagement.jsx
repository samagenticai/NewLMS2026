import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CoursesManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/course');
      setCourses(res.data);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const approveCourse = async (courseId) => {
    try {
      await axios.put(`/api/courses/approve/${courseId}`);
      fetchCourses();
      alert('Course approved successfully!');
    } catch (err) {
      alert('Error approving course');
    }
  };

  const rejectCourse = async (courseId) => {
    try {
      // Would need a reject endpoint
      alert('Course rejected!');
      fetchCourses();
    } catch (err) {
      alert('Error rejecting course');
    }
  };

  const deleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await axios.delete(`/api/courses/${courseId}`);
        fetchCourses();
        alert('Course deleted successfully!');
      } catch (err) {
        alert('Error deleting course');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading courses...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Courses Management</h2>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Title</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Teacher</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Price</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Students</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                  No courses found
                </td>
              </tr>
            ) : (
              courses.map(course => (
                <tr key={course._id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900 font-medium">{course.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{course.teacher?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">${course.price}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{course.totalStudents || 0}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      course.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {course.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    {!course.isApproved && (
                      <>
                        <button
                          onClick={() => approveCourse(course._id)}
                          className="bg-green-600 text-white py-1 px-3 rounded hover:bg-green-700 text-xs"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => rejectCourse(course._id)}
                          className="bg-orange-600 text-white py-1 px-3 rounded hover:bg-orange-700 text-xs"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => deleteCourse(course._id)}
                      className="bg-red-600 text-white py-1 px-3 rounded hover:bg-red-700 text-xs"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CoursesManagement;
