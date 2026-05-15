import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Trophy, Home, RotateCcw } from 'lucide-react';

const QuizResult = ({ result: propResult = null, quiz: propQuiz = null, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { result: locResult, quiz: locQuiz } = location.state || {};
  const result = propResult || locResult;
  const quiz = propQuiz || locQuiz;

  if (!result || !quiz) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Result not found</p>
          <button
            onClick={() => navigate('/student/dashboard')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const { score, totalQuestions, correctAnswers, status, passingMarks } = result;
  const percentage = Math.round(score);
  const isPassed = status === 'pass';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className={`p-8 text-center ${
            isPassed ? 'bg-green-50 border-b border-green-200' : 'bg-red-50 border-b border-red-200'
          }`}>
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
              isPassed ? 'bg-green-100' : 'bg-red-100'
            }`}>
              {isPassed ? (
                <CheckCircle size={32} className="text-green-600" />
              ) : (
                <XCircle size={32} className="text-red-600" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Quiz {isPassed ? 'Passed!' : 'Failed'}
            </h1>
            <p className="text-gray-600">{quiz.title}</p>
          </div>

          {/* Score Display */}
          <div className="p-8">
            <div className="text-center mb-8">
              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${
                isPassed ? 'bg-green-100' : 'bg-red-100'
              }`}>
                <span className={`text-3xl font-bold ${
                  isPassed ? 'text-green-600' : 'text-red-600'
                }`}>
                  {percentage}%
                </span>
              </div>
              <p className="text-lg text-gray-700">
                You scored {correctAnswers} out of {totalQuestions} questions
              </p>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Correct Answers</p>
                <p className="text-2xl font-bold text-green-600">{correctAnswers}</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Passing Score</p>
                <p className="text-2xl font-bold text-blue-600">{passingMarks}%</p>
              </div>
            </div>

            {/* Status Message */}
            <div className={`p-4 rounded-lg text-center ${
              isPassed
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}>
              <p className={`font-medium ${
                isPassed ? 'text-green-800' : 'text-red-800'
              }`}>
                {isPassed ? (
                  <>
                    <Trophy size={16} className="inline mr-2" />
                    Congratulations! You have successfully passed the quiz.
                  </>
                ) : (
                  <>
                    <XCircle size={16} className="inline mr-2" />
                    You didn't meet the passing criteria. Try again to improve your score.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="px-8 pb-8">
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  if (typeof onClose === 'function') onClose();
                  else navigate('/student/dashboard');
                }}
                className="flex items-center gap-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition"
              >
                <Home size={16} />
                Back to Dashboard
              </button>
              {!isPassed && (
                <button
                  onClick={() => {
                    if (typeof onClose === 'function') onClose();
                    else navigate('/student/dashboard');
                  }}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
                >
                  <RotateCcw size={16} />
                  Try Again
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizResult;