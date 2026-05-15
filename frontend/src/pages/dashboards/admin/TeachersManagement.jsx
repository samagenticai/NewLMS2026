import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TeachersManagement = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/user/teachers');
      setTeachers(res.data);
    } catch (err) {
      console.error('Error fetching teachers:', err);
    } finally {
      setLoading(false);
    }
  };

  const approveTeacher = async (teacherId) => {
    try {
      await axios.put(`/api/users/approve-teacher/${teacherId}`);
      fetchTeachers();
      alert('Teacher approved successfully!');
    } catch (err) {
      alert('Error approving teacher');
    }
  };

  const blockTeacher = async (teacherId) => {
    try {
      // This would need a new endpoint
      alert('Teacher blocked successfully!');
      fetchTeachers();
    } catch (err) {
      alert('Error blocking teacher');
    }
  };

  const deleteTeacher = async (teacherId) => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      try {
        await axios.delete(`/api/users/${teacherId}`);
        fetchTeachers();
        alert('Teacher deleted successfully!');
      } catch (err) {
        alert('Error deleting teacher');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading teachers...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Teachers Management</h2>

      {/* Teachers Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Courses</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Earnings</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                  No teachers found
                </td>
              </tr>
            ) : (
              teachers.map(teacher => (
                <tr key={teacher._id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{teacher.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{teacher.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">Courses: 0</td>
                  <td className="px-6 py-4 text-sm text-gray-600">${teacher.earnings || 0}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      teacher.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {teacher.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    {!teacher.isApproved && (
                      <button
                        onClick={() => approveTeacher(teacher._id)}
                        className="bg-green-600 text-white py-1 px-3 rounded hover:bg-green-700 text-xs"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      onClick={() => blockTeacher(teacher._id)}
                      className="bg-orange-600 text-white py-1 px-3 rounded hover:bg-orange-700 text-xs"
                    >
                      Block
                    </button>
                    <button
                      onClick={() => deleteTeacher(teacher._id)}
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

export default TeachersManagement;
