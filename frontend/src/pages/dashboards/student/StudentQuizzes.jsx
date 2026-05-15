import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FileText, Play, Clock, CheckCircle, XCircle, AlertCircle, BookOpen } from 'lucide-react';

const StudentQuizzes = ({ selectedCourse = null, onStartQuiz }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuizzes();
    fetchAttempts();
  }, []);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/quiz/student/quizzes', { withCredentials: true });
      setQuizzes(response.data);
    } catch (err) {
      console.error('Error fetching quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttempts = async () => {
    try {
      const response = await axios.get('/quiz/student/attempts', { withCredentials: true });
      setAttempts(response.data);
    } catch (err) {
      console.error('Error fetching attempts:', err);
    }
  };

  const handleStartQuiz = async (quizId) => {
    try {
      const response = await axios.get(`/quiz/student/attempt/${quizId}`, { withCredentials: true });
      if (typeof onStartQuiz === 'function') {
        onStartQuiz(response.data);
      } else {
        navigate(`/student/dashboard`, { state: { quiz: response.data } });
      }
    } catch (err) {
      console.error('Error starting quiz:', err);
      alert('Error starting quiz. You may not be enrolled or have reached attempt limit.');
    }
  };

  const filteredQuizzes = selectedCourse ? quizzes.filter(q => q.course._id === selectedCourse._id) : quizzes;

  const getQuizStatus = (quiz) => {
    if (!quiz.canAttempt) {
      return { status: 'max_attempts', text: `Max attempts (${quiz.maxAttempts}) reached` };
    }
    if (quiz.lastAttempt) {
      return {
        status: quiz.lastAttempt.status,
        text: `${quiz.lastAttempt.score}% - ${quiz.lastAttempt.status.toUpperCase()}`
      };
    }
    return { status: 'not_attempted', text: 'Not attempted yet' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">My Quizzes</h2>
          <p className="text-gray-600 mt-1">Test your knowledge with course quizzes</p>
        </div>
      </div>

      {/* Quiz Attempts History */}
      {attempts.length > 0 && (
        <div className="bg-white rounded-lg shadow border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BookOpen size={20} />
            Recent Attempts
          </h3>
          <div className="space-y-3">
            {attempts.slice(0, 5).map((attempt) => (
              <div key={attempt._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${
                    attempt.status === 'pass' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {attempt.status === 'pass' ? (
                      <CheckCircle size={16} className="text-green-600" />
                    ) : (
                      <XCircle size={16} className="text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{attempt.quiz.title}</p>
                    <p className="text-sm text-gray-500">{attempt.course.title}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">{attempt.score}%</p>
                  <p className="text-sm text-gray-500">
                    {new Date(attempt.submittedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Quizzes */}
      <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">
            <p>Loading quizzes...</p>
          </div>
        ) : quizzes.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FileText size={40} className="mx-auto mb-3 text-gray-400" />
            <p className="font-medium">No quizzes available</p>
            <p className="text-sm text-gray-400">Quizzes will appear here once your enrolled courses have them.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Quiz</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Course</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Questions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Time Limit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredQuizzes.map((quiz) => {
                  const status = getQuizStatus(quiz);
                  return (
                    <tr key={quiz._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{quiz.title}</p>
                          <p className="text-sm text-gray-500">{quiz.description}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">{quiz.course.title}</p>
                      </td>
                      <td className="px-6 py-4">{quiz.questions?.length || 0}</td>
                      <td className="px-6 py-4">
                        {quiz.timeLimit ? `${quiz.timeLimit} min` : 'No limit'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {status.status === 'pass' && (
                            <CheckCircle size={16} className="text-green-600" />
                          )}
                          {status.status === 'fail' && (
                            <XCircle size={16} className="text-red-600" />
                          )}
                          {status.status === 'max_attempts' && (
                            <AlertCircle size={16} className="text-orange-600" />
                          )}
                          {status.status === 'not_attempted' && (
                            <Clock size={16} className="text-gray-400" />
                          )}
                          <span className={`text-sm font-medium ${
                            status.status === 'pass' ? 'text-green-600' :
                            status.status === 'fail' ? 'text-red-600' :
                            status.status === 'max_attempts' ? 'text-orange-600' :
                            'text-gray-500'
                          }`}>
                            {status.text}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {quiz.canAttempt ? (
                          <button
                            onClick={() => handleStartQuiz(quiz._id)}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition"
                          >
                            <Play size={16} />
                            Start Quiz
                          </button>
                        ) : (
                          <span className="text-gray-500 text-sm">Cannot attempt</span>
                        )}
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

export default StudentQuizzes;