import React, { useState } from 'react';
import axios from 'axios';
import { Loader } from 'lucide-react';

const PaymentModal = ({ course, onClose, onSuccess, categoryName }) => {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleStripeCheckout = async () => {
    setProcessing(true);
    setError(null);
    try {
      // Create checkout session with category info
      const response = await axios.post('/payment/create-category-checkout-session', {
        categoryName: categoryName
      });

      if (response.data.url) {
        // Redirect to Stripe checkout
        window.location.href = response.data.url;
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create checkout session');
      console.error('Checkout error:', err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md shadow-xl">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Complete Payment</h2>
        
        <div className="mb-8 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-lg text-gray-800">{course.title}</h3>
          <p className="text-gray-600 mt-2">Price: <span className="text-2xl font-bold text-blue-600">${course.price}</span></p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Secure Payment powered by Stripe</strong><br />
            Your payment information is encrypted and secure.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition disabled:opacity-50"
            disabled={processing}
          >
            Cancel
          </button>
          <button
            onClick={handleStripeCheckout}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
            disabled={processing}
          >
            {processing ? (
              <>
                <Loader size={18} className="animate-spin" />
                Processing...
              </>
            ) : (
              `Pay $${course.price} with Stripe`
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;