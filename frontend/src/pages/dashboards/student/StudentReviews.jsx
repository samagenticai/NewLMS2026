import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, CheckCircle, MessageCircle } from 'lucide-react';

const StudentReviews = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [studentReviews, setStudentReviews] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchReviewData();
  }, []);

  const fetchReviewData = async () => {
    try {
      setLoading(true);
      
      // Try to fetch reviews
      let myReviewsRes = null;
      try {
        myReviewsRes = await axios.get('/review/student');
      } catch (err) {
        console.warn('Failed to fetch reviews from /review/student:', err.message);
        myReviewsRes = { data: [] };
      }

      // Try to fetch enrolled courses with alreadyReviewed flag
      let coursesRes = null;
      try {
        coursesRes = await axios.get('/review/enrolled-courses');
      } catch (err) {
        console.warn('Failed to fetch courses from /review/enrolled-courses, trying fallback:', err.message);
        // Fallback: try fetching from enrollment module
        try {
          const fallbackRes = await axios.get('/enrollment/student-courses');
          coursesRes = {
            data: (fallbackRes.data || []).map(course => ({
              _id: course._id,
              title: course.title,
              alreadyReviewed: false
            }))
          };
        } catch (fallbackErr) {
          console.error('Both review and enrollment endpoints failed:', fallbackErr.message);
          coursesRes = { data: [] };
        }
      }

      setEnrolledCourses(coursesRes.data || []);
      setStudentReviews(myReviewsRes.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching review data:', err);
      setError('Unable to load review data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!selectedCourseId) return setError('Please select a course to review.');
    if (rating < 1 || rating > 5) return setError('Please provide a rating between 1 and 5 stars.');

    const selectedCourse = enrolledCourses.find(c => c._id === selectedCourseId);
    if (selectedCourse?.alreadyReviewed) {
      return setError('You already reviewed this course.');
    }

    try {
      setSubmitLoading(true);
      const payload = {
        courseId: selectedCourseId,
        rating: Number(rating),
        reviewText: reviewText.trim()
      };
      console.log('Review submission payload:', payload);
      
      const res = await axios.post('/review', payload);
      console.log('Review submission response:', res);

      if (res.status === 201) {
        setSuccessMessage('Review submitted successfully!');
        setRating(0);
        setReviewText('');
        setSelectedCourseId('');
        await fetchReviewData();
      }
    } catch (err) {
      console.error('Error submitting review - Full error:', err);
      console.error('Error response:', err.response);
      setError(err.response?.data?.error || err.message || 'Failed to submit review.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const renderStars = (currentRating, onSetRating) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={20}
            className={
              star <= currentRating
                ? 'cursor-pointer fill-yellow-400 text-yellow-400'
                : 'cursor-pointer text-gray-300 hover:text-yellow-400'
            }
            onClick={() => onSetRating && onSetRating(star)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Submit a Course Review</h2>
      </div>

      <div className="bg-white rounded-lg shadow border border-gray-100 p-6">
        {loading ? (
          <p className="text-gray-500">Loading courses and your reviews...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-sm text-red-600">{error}</p>}
            {successMessage && <p className="text-sm text-green-600">{successMessage}</p>}

            <div>
              <label className="text-sm font-semibold text-gray-700">Course</label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a course</option>
                {enrolledCourses.length === 0 ? (
                  <option value="" disabled>No courses available</option>
                ) : (
                  enrolledCourses.map((course) => (
                    <option key={course._id} value={course._id} disabled={course.alreadyReviewed}>
                      {course.title}{course.alreadyReviewed ? ' (Already reviewed)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">Rating</label>
              <div className="mt-2">{renderStars(rating, setRating)}</div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700">Review (optional)</label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
                placeholder="Write your thoughts about the course..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitLoading}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold transition"
            >
              {submitLoading ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>

      <div className="bg-white rounded-lg shadow border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle size={20} className="text-green-600" />
          <h3 className="text-xl font-semibold text-gray-900">Your Reviews</h3>
        </div>

        {studentReviews.length === 0 ? (
          <div className="text-center text-gray-500">
            <MessageCircle size={40} className="mx-auto mb-2" />
            <p>You haven't submitted any reviews yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {studentReviews.map((review) => (
              <div key={review._id} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <p className="font-semibold text-gray-800">{review.courseId?.title || 'Course'}</p>
                    <p className="text-sm text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-1">{renderStars(review.rating)}</div>
                </div>
                {review.reviewText && <p className="mt-2 text-gray-700">{review.reviewText}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentReviews;
