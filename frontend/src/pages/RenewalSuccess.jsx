import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function RenewalSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  let userId = searchParams.get('userId');
  const categoryName = searchParams.get('categoryName');
  if (!userId && user) {
    userId = user.id || user._id;
  }

  useEffect(() => {
    const completeRenewal = async () => {
      try {
        await axios.post('http://localhost:5000/payment/renew-license', {
          userId,
          categoryName
        });
      } catch (err) {
        console.warn('Renewal API call failed:', err.response?.data || err.message);
        setError('Renewal failed. Please contact support.');
      }
      setLoading(false);
    };

    if (userId) {
      completeRenewal();
    } else {
      setLoading(false);
      setError('Missing user data');
    }
  }, [userId]);

  useEffect(() => {
    if (!loading && !error) {
      const timer = setTimeout(() => {
        navigate('/teacher/dashboard');
      }, 5000); // 5 seconds

      return () => clearTimeout(timer);
    }
  }, [loading, error, navigate]);

  const handleGoToDashboard = () => {
    navigate('/teacher/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Processing renewal...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-3xl font-bold text-red-600 mb-4">Renewal Failed</h1>
          <p className="text-gray-600 mb-8">{error}</p>
          <button
            onClick={handleGoToDashboard}
            className="bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mb-6"
        >
          <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto" />
        </motion.div>

        <h1 className="text-3xl font-bold text-gray-800 mb-4">License Renewed!</h1>
        <p className="text-gray-600 mb-4">
          Your teacher license has been successfully renewed. You can continue using all features.
        </p>
        <p className="text-gray-500 mb-8">
          Redirecting to dashboard...
        </p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleGoToDashboard}
          className="bg-green-500 text-white px-8 py-4 rounded-lg font-semibold hover:bg-green-600 transition-colors flex items-center justify-center mx-auto space-x-2"
        >
          <span>Go to Dashboard</span>
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </motion.div>
    </div>
  );
}