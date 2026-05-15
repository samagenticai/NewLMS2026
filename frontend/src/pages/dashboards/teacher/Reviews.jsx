import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, Search, MessageCircle } from 'lucide-react';

const Reviews = ({ user }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [averageRating, setAverageRating] = useState(0);
  const [ratingStats, setRatingStats] = useState({
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0
  });

  useEffect(() => {
    if (user?.id) {
      fetchReviews();
    }
  }, [user?.id]);

  useEffect(() => {
    calculateStats();
  }, [reviews]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/review/teacher/${user.id}`);
      setReviews(response.data || []);
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    if (reviews.length === 0) {
      setAverageRating(0);
      return;
    }

    // Calculate rating stats
    const stats = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      if (review.rating >= 1 && review.rating <= 5) {
        stats[review.rating]++;
      }
    });
    setRatingStats(stats);

    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    setAverageRating(avg.toFixed(1));
  };

  const filteredReviews = reviews.filter(review => {
    const studentName = review.userId ? `${review.userId.firstName} ${review.userId.lastName}` : '';
    const courseName = review.courseId?.title || '';
    const reviewText = review.reviewText || '';

    const matchSearch = studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       reviewText.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRating = filterRating === 'all' || review.rating === parseInt(filterRating);
    return matchSearch && matchRating;
  });

  const renderStars = (rating) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Student Reviews</h2>
        <div className="text-sm text-gray-600">
          Total Reviews: <span className="font-bold text-blue-600">{reviews.length}</span>
        </div>
      </div>

      {/* Rating Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Average Rating */}
          <div className="text-center">
            <p className="text-gray-600 text-sm font-medium mb-3">Average Rating</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-5xl font-bold text-blue-600">{averageRating}</span>
              <div className="flex flex-col gap-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={20}
                      className={star <= Math.round(averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500">out of 5</p>
              </div>
            </div>
          </div>

          {/* Rating Distribution */}
          <div className="md:col-span-2">
            <p className="text-gray-600 text-sm font-medium mb-4">Rating Distribution</p>
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-600 w-12">{rating}★</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-yellow-400 h-full transition-all"
                      style={{ width: `${reviews.length > 0 ? (ratingStats[rating] / reviews.length) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500 w-8">{ratingStats[rating]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-100 space-y-4">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search reviews by student name or course..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterRating('all')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filterRating === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Ratings
          </button>
          {[5, 4, 3, 2, 1].map((rating) => (
            <button
              key={rating}
              onClick={() => setFilterRating(rating.toString())}
              className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                filterRating === rating.toString()
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {rating}★
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 text-center text-gray-500">
            <p>Loading reviews...</p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="bg-white rounded-lg shadow border border-gray-100 p-12 text-center">
            <MessageCircle size={40} className="mx-auto mb-3 text-gray-400" />
            <p className="font-medium text-gray-600">
              {searchTerm || filterRating !== 'all' ? 'No reviews found matching your filter' : 'No reviews yet'}
            </p>
            <p className="text-sm text-gray-500 mt-2">Student reviews will appear here as students complete your courses.</p>
          </div>
        ) : (
          filteredReviews.map((review) => (
            <div key={review._id} className="bg-white rounded-lg shadow border border-gray-100 p-6 hover:shadow-md transition">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  {/* Student Info */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {review.userId?.firstName?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{review.userId ? `${review.userId.firstName} ${review.userId.lastName}` : 'Anonymous'}</p>
                      <p className="text-xs text-gray-500">{review.courseId?.title || 'Course'}</p>
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="mb-3">
                    {renderStars(review.rating)}
                  </div>

                  {/* Comment */}
                  <p className="text-gray-700 leading-relaxed">{review.reviewText}</p>

                  {/* Date */}
                  <p className="text-xs text-gray-500 mt-3">
                    {new Date(review.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Reviews;
