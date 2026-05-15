import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, CheckCircle, XCircle } from 'lucide-react';

const Attendance = ({ user, activeCategory }) => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState({}); // { studentId: isPresent }
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, [activeCategory]);

  const fetchCourses = async () => {
    try {
      const res = await axios.get(`/course/my-courses?category=${activeCategory}`);
      setCourses(res.data);
      if (res.data.length > 0) {
        setSelectedCourse(res.data[0]._id);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  useEffect(() => {
    if (selectedCourse && date) {
      fetchClassData();
    }
  }, [selectedCourse, date]);

  const fetchClassData = async () => {
    try {
      setLoading(true);
      // 1. Fetch Students Enrolled in this Course
      // Note: We need an endpoint to get enrolled students for a course. 
      // Assuming a standard approach or we'll fetch course details that includes them.
      const enrollRes = await axios.get(`/enrollment/course/${selectedCourse}/students`).catch(() => ({ data: [] }));
      const enrolledStudents = enrollRes.data;
      setStudents(enrolledStudents);

      // 2. Fetch Attendance Records for this Course + Date
      const attRes = await axios.get(`/attendance/course/${selectedCourse}/${date}`);
      const records = {};
      attRes.data.forEach(record => {
        records[record.student._id || record.student] = record.isPresent;
      });
      setAttendanceRecords(records);
    } catch (err) {
      console.error('Error fetching attendance data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (studentId, isPresent) => {
    try {
      setSaving(true);
      await axios.post('/attendance', {
        courseId: selectedCourse,
        date: date,
        studentId: studentId,
        isPresent: isPresent
      });
      
      // Optimitistic update
      setAttendanceRecords(prev => ({ ...prev, [studentId]: isPresent }));
    } catch (err) {
      alert('Error saving attendance: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Class Attendance</h2>
      </div>

      {/* Controls Container */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-100 flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Course</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {courses.map(c => (
              <option key={c._id} value={c._id}>{c.title} ({c.category})</option>
            ))}
          </select>
        </div>
        
        <div className="md:w-1/3">
          <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
          <h3 className="font-semibold text-gray-700 flex items-center gap-2">
            <Users size={20} /> Enrolled Students List
          </h3>
          <span className="text-sm text-gray-500 font-medium">Date: {new Date(date).toLocaleDateString()}</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading students and attendance data...</div>
        ) : students.length === 0 ? (
          <div className="p-8 text-center text-gray-500 italic">No students are currently enrolled in this course.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {students.map((student) => {
              const studentObj = student.student || student; // Handle populated vs nested structs
              const isPresent = attendanceRecords[studentObj._id];
              
              return (
                <div key={studentObj._id} className="p-4 flex flex-col sm:flex-row justify-between items-center hover:bg-gray-50 transition">
                  <div className="flex items-center gap-4 mb-3 sm:mb-0">
                    <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-lg">
                      {studentObj.name ? studentObj.name.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{studentObj.name || 'Unknown Student'}</p>
                      <p className="text-sm text-gray-500">{studentObj.email || studentObj._id}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      disabled={saving}
                      onClick={() => handleMarkAttendance(studentObj._id, true)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                        isPresent === true 
                          ? 'bg-green-100 text-green-700 border border-green-200 shadow-sm' 
                          : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <CheckCircle size={18} className={isPresent === true ? 'text-green-600' : ''} />
                      Present
                    </button>
                    
                    <button
                      disabled={saving}
                      onClick={() => handleMarkAttendance(studentObj._id, false)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                        isPresent === false 
                          ? 'bg-red-100 text-red-700 border border-red-200 shadow-sm' 
                          : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <XCircle size={18} className={isPresent === false ? 'text-red-600' : ''} />
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
