import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Clock, ArrowRight, ArrowLeft, Send } from 'lucide-react';

const QuizAttempt = ({ quiz: initialQuizProp = null, onSubmitResult, onExit }) => {
  const { quizId: paramQuizId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [quiz, setQuiz] = useState(initialQuizProp || location.state?.quiz || null);
  const effectiveQuizId = quiz?._id || paramQuizId;
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [loading, setLoading] = useState(!quiz);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!quiz) {
      // Fetch quiz if not passed via state
      fetchQuiz();
    } else {
      initializeQuiz();
    }
  }, [quiz]);

  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      handleSubmitQuiz();
    }
  }, [timeLeft]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const idToFetch = effectiveQuizId;
      const response = await axios.get(`/quiz/student/attempt/${idToFetch}`, { withCredentials: true });
      setQuiz(response.data);
    } catch (err) {
      console.error('Error fetching quiz:', err);
      alert('Error loading quiz');
      navigate('/student/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const initializeQuiz = () => {
    if (quiz) {
      setStartTime(Date.now());
      setTimeLeft(quiz.timeLimit ? quiz.timeLimit * 60 : null); // Convert minutes to seconds
      // Initialize answers array
      setAnswers(new Array(quiz.questions.length).fill(null));
    }
  };

  const handleAnswerSelect = (questionIndex, answerIndex) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (submitting) return;

    try {
      setSubmitting(true);
      const timeTaken = startTime ? Math.round((Date.now() - startTime) / 1000 / 60) : null; // in minutes

      const formattedAnswers = answers.map((answer, index) => ({
        questionIndex: index,
        selectedAnswer: answer
      }));

      const response = await axios.post('/quiz/student/submit', {
        quizId: quiz?._id || effectiveQuizId,
        answers: formattedAnswers,
        timeTaken
      }, { withCredentials: true });

      if (typeof onSubmitResult === 'function') {
        onSubmitResult(response.data.result);
      } else {
        navigate('/student/quiz-result', { state: { result: response.data.result, quiz } });
      }
    } catch (err) {
      console.error('Error submitting quiz:', err);
      alert('Error submitting quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Quiz not found</p>
          <button
            onClick={() => {
              if (typeof onExit === 'function') onExit();
              else navigate('/student/dashboard');
            }}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQ = quiz.questions[currentQuestion];
  const answeredCount = answers.filter(answer => answer !== null).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{quiz.title}</h1>
              <p className="text-sm text-gray-600">
                Question {currentQuestion + 1} of {quiz.questions.length}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  if (typeof onExit === 'function') onExit();
                  else navigate('/student/dashboard');
                }}
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                ← Back to Quizzes
              </button>
              {timeLeft !== null && (
                <div className="flex items-center gap-2 text-lg font-mono">
                  <Clock size={20} className={timeLeft < 300 ? 'text-red-600' : 'text-gray-600'} />
                  <span className={timeLeft < 300 ? 'text-red-600 font-bold' : 'text-gray-600'}>
                    {formatTime(timeLeft)}
                  </span>
                </div>
              )}
              <div className="text-sm text-gray-600">
                Answered: {answeredCount}/{quiz.questions.length}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {/* Question */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-6">
              {currentQ.questionText}
            </h2>

            {/* Options */}
            <div className="space-y-3">
              {currentQ.options.map((option, index) => (
                <label
                  key={index}
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    answers[currentQuestion] === index
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion}`}
                    value={index}
                    checked={answers[currentQuestion] === index}
                    onChange={() => handleAnswerSelect(currentQuestion, index)}
                    className="mr-3 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ArrowLeft size={16} />
              Previous
            </button>

            <div className="flex gap-2">
              {/* Question Navigation */}
              {quiz.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`w-8 h-8 rounded-full text-sm font-medium transition ${
                    index === currentQuestion
                      ? 'bg-blue-600 text-white'
                      : answers[index] !== null
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            {currentQuestion === quiz.questions.length - 1 ? (
              <button
                onClick={handleSubmitQuiz}
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={16} />
                {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
              >
                Next
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizAttempt;