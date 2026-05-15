import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Check, FileText } from 'lucide-react';

const Assignments = ({ user, activeCategory }) => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);

  // New Assignment Form State
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: ''
  });

  const [gradingAssignment, setGradingAssignment] = useState(null);
  const [gradeData, setGradeData] = useState({ marks: '', feedback: '' });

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
    if (selectedCourse) {
      fetchAssignments();
    }
  }, [selectedCourse]);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/assignment/course/${selectedCourse}`);
      setAssignments(res.data);
    } catch (err) {
      console.error('Error fetching assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/assignment', {
        ...formData,
        courseId: selectedCourse
      });
      setShowForm(false);
      setFormData({ title: '', description: '', dueDate: '' });
      fetchAssignments();
      alert('Assignment created successfully');
    } catch (err) {
      alert('Error creating assignment: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleGradeSubmit = async (e, assignmentId, studentId) => {
    e.preventDefault();
    try {
      await axios.post('/assignment/grade', {
        assignmentId,
        studentId,
        marks: gradeData.marks,
        feedback: gradeData.feedback
      });
      setGradingAssignment(null);
      setGradeData({ marks: '', feedback: '' });
      fetchAssignments();
      alert('Grade submitted');
    } catch (err) {
      alert('Error submitting grade: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Manage Assignments</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
        >
          <Plus size={20} />
          Create Assignment
        </button>
      </div>

      {/* Course Selector */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Course to View Assignments</label>
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          {courses.map(c => (
            <option key={c._id} value={c._id}>{c.title} ({c.category})</option>
          ))}
        </select>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow border border-purple-100">
          <h3 className="text-xl font-semibold mb-4">New Assignment for Selected Course</h3>
          <form onSubmit={handleCreateAssignment} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description / Instructions</label>
              <textarea
                required
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="datetime-local"
                required
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700">Save</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-200">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Assignments List */}
      <div className="space-y-4">
        {loading ? (
          <p className="text-gray-500">Loading assignments...</p>
        ) : assignments.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
            No assignments found for this course. Click "Create Assignment" to add one.
          </div>
        ) : (
          assignments.map((assignment) => (
            <div key={assignment._id} className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
              <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{assignment.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{assignment.description}</p>
                  <p className="text-xs font-semibold text-red-500 mt-2">Due: {new Date(assignment.dueDate).toLocaleString()}</p>
                </div>
                <div className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                  {assignment.submissions?.length || 0} Submissions
                </div>
              </div>

              {/* Submissions List */}
              <div className="p-4">
                <h4 className="font-semibold text-gray-700 flex items-center gap-2 mb-3">
                  <FileText size={18} /> Student Submissions
                </h4>
                {assignment.submissions?.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No submissions yet.</p>
                ) : (
                  <div className="space-y-3">
                    {assignment.submissions?.map((sub) => (
                      <div key={sub.student} className="flex flex-wrap items-center justify-between p-3 bg-gray-50 rounded border border-gray-100">
                        <div className="w-full md:w-1/3 mb-2 md:mb-0">
                          <p className="font-medium text-sm">Student ID: <span className="text-gray-600 font-mono text-xs">{sub.student}</span></p>
                          <a href={sub.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm hover:underline mt-1 inline-block">View Submitted File</a>
                        </div>
                        
                        <div className="w-full md:w-2/3">
                          {sub.marks !== null ? (
                            <div className="flex items-center gap-2 text-green-700 bg-green-50 px-3 py-2 rounded text-sm">
                              <Check size={16} /> Graded: {sub.marks} marks ({sub.feedback})
                            </div>
                          ) : gradingAssignment === `${assignment._id}-${sub.student}` ? (
                            <form onSubmit={(e) => handleGradeSubmit(e, assignment._id, sub.student)} className="flex gap-2">
                              <input
                                type="number"
                                required
                                placeholder="Marks"
                                value={gradeData.marks}
                                onChange={(e) => setGradeData({ ...gradeData, marks: e.target.value })}
                                className="w-20 px-2 py-1 text-sm border rounded"
                              />
                              <input
                                type="text"
                                placeholder="Feedback (Optional)"
                                value={gradeData.feedback}
                                onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                                className="flex-1 px-2 py-1 text-sm border rounded"
                              />
                              <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">Submit</button>
                              <button type="button" onClick={() => setGradingAssignment(null)} className="text-gray-500 text-sm px-2">Cancel</button>
                            </form>
                          ) : (
                            <button
                              onClick={() => setGradingAssignment(`${assignment._id}-${sub.student}`)}
                              className="text-sm bg-yellow-100 text-yellow-700 px-3 py-1 rounded hover:bg-yellow-200 font-medium"
                            >
                              Grade Submission
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Assignments;
