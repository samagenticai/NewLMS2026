import React, { useState } from 'react';

const Reviews = () => {
  const [reviews, setReviews] = useState([
    { id: 1, student: 'John', course: 'Web Dev', rating: 5, message: 'Excellent course!' },
    { id: 2, student: 'Jane', course: 'Design', rating: 4, message: 'Good content' }
  ]);

  const deleteReview = (id) => {
    if (window.confirm('Delete this review?')) {
      setReviews(reviews.filter(r => r.id !== id));
      alert('Review deleted!');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Reviews</h2>

      <div className="space-y-4">
        {reviews.map(review => (
          <div key={review.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-lg font-bold text-gray-900">{review.student}</p>
                <p className="text-sm text-gray-600">{review.course}</p>
              </div>
              <button onClick={() => deleteReview(review.id)} className="bg-red-600 text-white py-1 px-3 rounded text-sm hover:bg-red-700">
                Delete
              </button>
            </div>
            <div className="mb-3">
              <span className="text-yellow-500">{'⭐'.repeat(review.rating)}</span>
            </div>
            <p className="text-gray-700">{review.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reviews;