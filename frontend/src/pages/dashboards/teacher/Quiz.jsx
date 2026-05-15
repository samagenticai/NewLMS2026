import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Trash2, Edit2, Eye, FileText, X, CheckCircle, Users } from 'lucide-react';

const Quiz = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    timeLimit: '',
    passingMarks: 60,
    maxAttempts: 1,
    questions: []
  });
  const [showResults, setShowResults] = useState(false);
  const [selectedQuizResults, setSelectedQuizResults] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchQuizzes();
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/course/my-courses', { withCredentials: true });
      setCourses(response.data);
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const fetchQuizzes = async () => {
    if (!selectedCourse) return;
    try {
      setLoading(true);
      const response = await axios.get(`/quiz/course/${selectedCourse}`, { withCredentials: true });
      setQuizzes(response.data);
    } catch (err) {
      console.error('Error fetching quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (quiz = null) => {
    if (quiz) {
      setEditingQuiz(quiz);
      setFormData({
        title: quiz.title,
        description: quiz.description,
        timeLimit: quiz.timeLimit || '',
        passingMarks: quiz.passingMarks,
        maxAttempts: quiz.maxAttempts,
        questions: quiz.questions || []
      });
    } else {
      setEditingQuiz(null);
      setFormData({
        title: '',
        description: '',
        timeLimit: '',
        passingMarks: 60,
        maxAttempts: 1,
        questions: []
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingQuiz(null);
    setFormData({
      title: '',
      description: '',
      timeLimit: '',
      passingMarks: 60,
      maxAttempts: 1,
      questions: []
    });
  };

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [...formData.questions, {
        questionText: '',
        options: ['', '', '', ''],
        correctAnswer: 0
      }]
    });
  };

  const updateQuestion = (index, field, value) => {
    const updatedQuestions = [...formData.questions];
    updatedQuestions[index][field] = value;
    setFormData({ ...formData, questions: updatedQuestions });
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    const updatedQuestions = [...formData.questions];
    updatedQuestions[questionIndex].options[optionIndex] = value;
    setFormData({ ...formData, questions: updatedQuestions });
  };

  const removeQuestion = (index) => {
    const updatedQuestions = formData.questions.filter((_, i) => i !== index);
    setFormData({ ...formData, questions: updatedQuestions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.questions.length === 0) {
      alert('Please add at least one question');
      return;
    }

    // Validate questions
    for (let q of formData.questions) {
      if (!q.questionText.trim()) {
        alert('All questions must have text');
        return;
      }
      if (q.options.some(opt => !opt.trim())) {
        alert('All questions must have 4 options');
        return;
      }
    }

    try {
      const quizData = {
        ...formData,
        courseId: selectedCourse,
        timeLimit: formData.timeLimit ? parseInt(formData.timeLimit) : null
      };

      if (editingQuiz) {
        await axios.put(`/quiz/${editingQuiz._id}`, quizData, { withCredentials: true });
      } else {
        await axios.post('/quiz', quizData, { withCredentials: true });
      }
      fetchQuizzes();
      handleCloseModal();
    } catch (err) {
      console.error('Error saving quiz:', err);
      alert('Error saving quiz');
    }
  };

  const handleDelete = async (quizId) => {
    if (window.confirm('Are you sure you want to delete this quiz? This will also delete all student attempts.')) {
      try {
        await axios.delete(`/quiz/${quizId}`, { withCredentials: true });
        fetchQuizzes();
      } catch (err) {
        console.error('Error deleting quiz:', err);
        alert('Error deleting quiz');
      }
    }
  };

  const handleViewResults = async (quizId) => {
    try {
      const response = await axios.get(`/quiz/results/${quizId}`, { withCredentials: true });
      setSelectedQuizResults(response.data);
      setShowResults(true);
    } catch (err) {
      console.error('Error fetching results:', err);
      alert('Error fetching results');
    }
  };

  const filteredQuizzes = quizzes.filter(quiz =>
    quiz.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Quiz Management</h2>
        <button
          onClick={() => handleOpenModal()}
          disabled={!selectedCourse}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-bold transition-all"
        >
          <Plus size={20} />
          Create Quiz
        </button>
      </div>

      {/* Course Selection */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Course</label>
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Choose a course...</option>
          {courses.map(course => (
            <option key={course._id} value={course._id}>{course.title}</option>
          ))}
        </select>
      </div>

      {selectedCourse && (
        <>
          {/* Search */}
          <div className="bg-white p-4 rounded-lg shadow border border-gray-100">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search quizzes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Quiz List */}
          <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-gray-500">
                <p>Loading quizzes...</p>
              </div>
            ) : filteredQuizzes.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <FileText size={40} className="mx-auto mb-3 text-gray-400" />
                <p className="font-medium">
                  {searchTerm ? 'No quizzes found' : 'No quizzes created yet'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Title</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Questions</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Passing Score</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Max Attempts</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredQuizzes.map((quiz) => (
                      <tr key={quiz._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{quiz.title}</td>
                        <td className="px-6 py-4">{quiz.questions?.length || 0}</td>
                        <td className="px-6 py-4">{quiz.passingMarks}%</td>
                        <td className="px-6 py-4">{quiz.maxAttempts}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleOpenModal(quiz)}
                              className="p-2 hover:bg-blue-100 text-blue-600 rounded transition"
                              title="Edit Quiz"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => handleViewResults(quiz._id)}
                              className="p-2 hover:bg-green-100 text-green-600 rounded transition"
                              title="View Results"
                            >
                              <Users size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(quiz._id)}
                              className="p-2 hover:bg-red-100 text-red-600 rounded transition"
                              title="Delete Quiz"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Quiz Creation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white sticky top-0">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold">{editingQuiz ? 'Edit Quiz' : 'Create New Quiz'}</h3>
                <button onClick={handleCloseModal} className="hover:bg-blue-800 p-2 rounded">
                  <X size={24} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Quiz Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Time Limit (minutes)</label>
                  <input
                    type="number"
                    value={formData.timeLimit}
                    onChange={(e) => setFormData({ ...formData, timeLimit: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Passing Marks (%) *</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.passingMarks}
                    onChange={(e) => setFormData({ ...formData, passingMarks: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Max Attempts *</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.maxAttempts}
                    onChange={(e) => setFormData({ ...formData, maxAttempts: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Questions Section */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold text-gray-800">Questions ({formData.questions.length})</h4>
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition"
                  >
                    <Plus size={16} />
                    Add Question
                  </button>
                </div>

                {formData.questions.map((question, qIndex) => (
                  <div key={qIndex} className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
                    <div className="flex justify-between items-start mb-3">
                      <h5 className="font-medium text-gray-700">Question {qIndex + 1}</h5>
                      <button
                        type="button"
                        onClick={() => removeQuestion(qIndex)}
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="mb-3">
                      <input
                        type="text"
                        placeholder="Enter question text"
                        value={question.questionText}
                        onChange={(e) => updateQuestion(qIndex, 'questionText', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      {question.options.map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qIndex}`}
                            checked={question.correctAnswer === oIndex}
                            onChange={() => updateQuestion(qIndex, 'correctAnswer', oIndex)}
                            className="text-blue-600 focus:ring-blue-500"
                          />
                          <input
                            type="text"
                            placeholder={`Option ${oIndex + 1}`}
                            value={option}
                            onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                          {question.correctAnswer === oIndex && (
                            <CheckCircle size={16} className="text-green-600" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {formData.questions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FileText size={32} className="mx-auto mb-2 text-gray-400" />
                    <p>No questions added yet. Click "Add Question" to get started.</p>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
                >
                  {editingQuiz ? 'Update Quiz' : 'Create Quiz'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Results Modal */}
      {showResults && selectedQuizResults && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-green-600 to-green-700 p-6 text-white sticky top-0">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold">Quiz Results: {selectedQuizResults.quiz.title}</h3>
                <button onClick={() => setShowResults(false)} className="hover:bg-green-800 p-2 rounded">
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <p className="text-gray-600">Total Questions: {selectedQuizResults.quiz.totalQuestions}</p>
              </div>

              {selectedQuizResults.attempts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Users size={32} className="mx-auto mb-2 text-gray-400" />
                  <p>No attempts yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Student</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Score</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Correct</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedQuizResults.attempts.map((attempt) => (
                        <tr key={attempt._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-gray-900">{attempt.user.name}</p>
                              <p className="text-sm text-gray-500">{attempt.user.email}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-medium">{attempt.score}%</td>
                          <td className="px-4 py-3">{attempt.correctAnswers}/{attempt.totalQuestions}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              attempt.status === 'pass'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {attempt.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {new Date(attempt.submittedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;
