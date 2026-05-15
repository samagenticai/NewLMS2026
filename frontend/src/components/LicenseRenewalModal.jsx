import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, X, AlertTriangle } from 'lucide-react';
import axios from 'axios';

const LicenseRenewalModal = ({ isOpen, onClose, userId, activeCategory, unlockedCategories = [], isInline = false }) => {
  const [loading, setLoading] = useState(false);

  // Filter only expired categories
  const expiredCategories = unlockedCategories.filter(cat => 
    new Date(cat.licenseExpiry).getTime() <= Date.now()
  );

  // Default selection to the active category if it's expired, else the first expired one
  const defaultCategory = expiredCategories.find(c => c.name === activeCategory) 
    ? activeCategory 
    : (expiredCategories[0]?.name || activeCategory);

  const [selectedCategory, setSelectedCategory] = useState(defaultCategory || activeCategory);

  // If we don't have expired categories, we probably shouldn't show the modal
  if (!isOpen || expiredCategories.length === 0) return null;

  const handleRenewal = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/payment/create-renewal-checkout-session', {
        userId,
        categoryName: selectedCategory
      });
      window.location.href = response.data.url;
    } catch (error) {
      console.error('Renewal error:', error);
      alert('Renewal failed. Please try again.');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={isInline ? "w-full flex justify-center mt-10" : "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className={isInline ? "bg-white rounded-xl shadow-xl border border-gray-100 p-8 w-full max-w-lg" : "bg-white rounded-lg p-6 w-full max-w-md mx-4"}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">License Expiring</h2>
            {!isInline && (
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>

          <div className="mb-6">
            <div className="flex items-center mb-4">
              <AlertTriangle className="w-8 h-8 text-yellow-500 mr-3" />
              <div>
                <h3 className="font-semibold text-gray-800">License Expired</h3>
                <p className="text-sm text-gray-600">Select an expired category to renew and continue using teacher features</p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Category to Renew</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                {expiredCategories.map((cat, idx) => (
                  <option key={idx} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>Renewal Fee:</strong> $2.00
              </p>
              <p className="text-sm text-yellow-800 mt-1">
                Your license will be extended for another 5 minutes.
              </p>
            </div>
          </div>

          <div className="flex space-x-3">
            {!isInline && (
              <button
                onClick={onClose}
                className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                disabled={loading}
              >
                Cancel
              </button>
            )}
            <button
              onClick={handleRenewal}
              disabled={loading}
              className="flex-1 bg-blue-500 text-white py-3 px-4 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Renew License</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default LicenseRenewalModal;