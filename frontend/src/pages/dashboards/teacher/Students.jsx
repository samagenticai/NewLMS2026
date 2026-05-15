import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Search, Mail, Phone, Calendar, UserCheck, Lock, Unlock, Trash2, AlertCircle, CheckCircle } from 'lucide-react';

const Students = ({ user, activeCategory }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'active', 'blocked'
  const [actionLoading, setActionLoading] = useState(null); // Track which button is loading

  useEffect(() => {
    fetchStudents();
  }, [activeCategory]);

  useEffect(() => {
    // Filter students based on search term and status
    let filtered = students;

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(student => student.status === filterStatus);
    }

    // Filter by search term
    if (searchTerm.trim() !== '') {
      const lowercaseSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(student => {
        return (
          student.studentName.toLowerCase().includes(lowercaseSearch) ||
          student.studentEmail.toLowerCase().includes(lowercaseSearch) ||
          student.courseName.toLowerCase().includes(lowercaseSearch)
        );
      });
    }

    setFilteredStudents(filtered);
  }, [searchTerm, students, filterStatus]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      
      // Fetch all students with progress tracking
      const response = await axios.get('/enrollment/teacher-students-progress', {
        params: { category: activeCategory }
      });
      
      setStudents(response.data || []);
    } catch (err) {
      console.error('Error fetching students:', err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockStudent = async (enrollmentId, studentName) => {
    if (!window.confirm(`Are you sure you want to block ${studentName}? They won't be able to access this course.`)) {
      return;
    }

    try {
      setActionLoading(enrollmentId);
      const response = await axios.put(`/enrollment/block/${enrollmentId}`);
      console.log('✅ Student blocked successfully:', response.data);
      
      // Refresh students list
      await fetchStudents();
      alert(`${studentName} has been blocked successfully!`);
    } catch (err) {
      console.error('Error blocking student:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to block student';
      alert(`Error: ${errorMessage}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnblockStudent = async (enrollmentId, studentName) => {
    try {
      setActionLoading(enrollmentId);
      const response = await axios.put(`/enrollment/unblock/${enrollmentId}`);
      console.log('✅ Student unblocked successfully:', response.data);
      
      // Refresh students list
      await fetchStudents();
      alert(`${studentName} has been unblocked successfully!`);
    } catch (err) {
      console.error('Error unblocking student:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to unblock student';
      alert(`Error: ${errorMessage}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveStudent = async (enrollmentId, studentName) => {
    if (!window.confirm(`Are you sure you want to remove ${studentName} from this course? This action cannot be undone.`)) {
      return;
    }

    try {
      setActionLoading(enrollmentId);
      const response = await axios.delete(`/enrollment/remove/${enrollmentId}`);
      console.log('✅ Student removed successfully:', response.data);
      
      // Refresh students list
      await fetchStudents();
      alert(`${studentName} has been removed from the course successfully!`);
    } catch (err) {
      console.error('Error removing student:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to remove student';
      alert(`Error: ${errorMessage}`);
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 rounded-full">
            <CheckCircle size={14} className="text-green-600" />
            <span className="text-sm font-medium text-green-700">Active</span>
          </div>
        );
      case 'blocked':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-red-100 rounded-full">
            <AlertCircle size={14} className="text-red-600" />
            <span className="text-sm font-medium text-red-700">Blocked</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
            <span className="text-sm font-medium text-gray-700">Unknown</span>
          </div>
        );
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 20) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  const activeCount = students.filter(s => s.status === 'active').length;
  const blockedCount = students.filter(s => s.status === 'blocked').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Student Manager</h2>
        <div className="text-sm text-gray-600">
          Total: <span className="font-bold text-blue-600">{students.length}</span> students
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Search Bar */}
        <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
          <div className="relative">
            <Search size={20} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Students ({students.length})</option>
            <option value="active">Active ({activeCount})</option>
            <option value="blocked">Blocked ({blockedCount})</option>
          </select>
        </div>
      </div>

      {/* Students List */}
      <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="inline-block animate-spin">
              <Users size={32} className="text-gray-400" />
            </div>
            <p className="mt-3">Loading students...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Users size={40} className="mx-auto mb-3 text-gray-400" />
            <p className="font-medium">
              {searchTerm || filterStatus !== 'all' ? 'No students found' : 'No students enrolled yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Enrolled
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredStudents.map((student) => (
                  <tr key={student.enrollmentId} className="hover:bg-gray-50 transition">
                    {/* Student Info */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {student.studentName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{student.studentName}</p>
                          <a href={`mailto:${student.studentEmail}`} className="text-xs text-gray-500 hover:text-blue-600">
                            {student.studentEmail}
                          </a>
                        </div>
                      </div>
                    </td>

                    {/* Course Info */}
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 font-medium">{student.courseName}</div>
                      <div className="text-xs text-gray-500">{student.courseCategory}</div>
                    </td>

                    {/* Enrollment Date */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar size={16} className="text-gray-400" />
                        <span className="text-sm">{formatDate(student.enrolledAt)}</span>
                      </div>
                    </td>

                    {/* Progress */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${getProgressColor(student.progress)}`}
                              style={{ width: `${student.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-bold text-gray-700 w-8">{student.progress}%</span>
                        </div>
                        {student.completed && (
                          <div className="flex items-center gap-1">
                            <CheckCircle size={12} className="text-green-600" />
                            <span className="text-xs text-green-600 font-medium">Completed</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(student.status)}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {student.status === 'active' ? (
                          <>
                            <button
                              onClick={() => handleBlockStudent(student.enrollmentId, student.studentName)}
                              disabled={actionLoading === student.enrollmentId}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                              title="Block student"
                            >
                              <Lock size={18} />
                            </button>
                            <button
                              onClick={() => handleRemoveStudent(student.enrollmentId, student.studentName)}
                              disabled={actionLoading === student.enrollmentId}
                              className="p-2 text-red-700 hover:bg-red-100 rounded-lg transition disabled:opacity-50"
                              title="Remove student"
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        ) : student.status === 'blocked' ? (
                          <>
                            <button
                              onClick={() => handleUnblockStudent(student.enrollmentId, student.studentName)}
                              disabled={actionLoading === student.enrollmentId}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition disabled:opacity-50"
                              title="Unblock student"
                            >
                              <Unlock size={18} />
                            </button>
                            <button
                              onClick={() => handleRemoveStudent(student.enrollmentId, student.studentName)}
                              disabled={actionLoading === student.enrollmentId}
                              className="p-2 text-red-700 hover:bg-red-100 rounded-lg transition disabled:opacity-50"
                              title="Remove student"
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stats */}
      {students.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4 border border-gray-100">
            <div className="text-gray-600 text-sm font-medium">Total Students</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">{students.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border border-gray-100">
            <div className="text-gray-600 text-sm font-medium">Active</div>
            <div className="text-3xl font-bold text-green-600 mt-2">{activeCount}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border border-gray-100">
            <div className="text-gray-600 text-sm font-medium">Blocked</div>
            <div className="text-3xl font-bold text-red-600 mt-2">{blockedCount}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border border-gray-100">
            <div className="text-gray-600 text-sm font-medium">Search Results</div>
            <div className="text-3xl font-bold text-purple-600 mt-2">{filteredStudents.length}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;