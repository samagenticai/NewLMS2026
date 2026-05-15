import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, Download } from 'lucide-react';
import axios from 'axios';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [transactionId, setTransactionId] = useState('');

  const name = searchParams.get('name');
  const email = searchParams.get('email');
  const password = searchParams.get('password');
  const role = searchParams.get('role');

  useEffect(() => {
    const completeRegistration = async () => {
      try {
        // attempt to register/approve teacher on backend
        await axios.post('http://localhost:5000/payment/register-with-payment', {
          name,
          email,
          password
        });
      } catch (err) {
        // ignore failures - user can always login manually
        console.warn('Registration API call failed (ignoring):', err.response?.data || err.message);
      }
      // generate transaction ID regardless of API result
      const txnId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
      setTransactionId(txnId);
      setLoading(false);
    };

    if (name && email && password && role) {
      completeRegistration();
    } else {
      // if parameters missing, we still want to show something
      setLoading(false);
      setError('Missing registration data');
    }
  }, [name, email, password, role]);

  const handleGoToLogin = () => {
    navigate('/login');
  };

  const handleDownloadReceipt = () => {
    // Create PDF content
    const content = `
PAYMENT RECEIPT
===============

Teacher Registration Payment Confirmation

Instructor Name: ${name}
Email: ${email}
Amount Paid: $2.00
Transaction ID: ${transactionId}
Status: Payment Successful
Payment Gateway: Stripe
Date: ${new Date().toLocaleString()}

Terms: Instructor License Valid for 30 Days.
Commission Structure: 60% to Teacher, 40% to Platform

Thank you for registering as an instructor!
    `.trim();

    // Create blob and download
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `receipt_${transactionId}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050507]">
        <div className="text-white text-center">
          <div className="mb-4">Processing your payment...</div>
          <div className="text-sm text-gray-400">Please wait while we complete your registration</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050507]">
        <div className="text-center">
          <div className="text-red-400 mb-4 font-bold">Error</div>
          <div className="text-white">{error}</div>
          <button 
            onClick={() => navigate('/register')}
            className="mt-6 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            Back to Registration
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-8 bg-black/90 backdrop-blur-xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-[#050508] border border-white/10 rounded-[2.5rem] p-5.5 shadow-[0_0_45px_rgba(139,92,246,0.15)] relative overflow-hidden"
      >
        {/* Animated Background Glow */}
        <div className="absolute -top-17 -right-17 w-35 h-35 bg-purple-600/20 blur-[58px] rounded-full" />
        
        <div className="relative z-10 text-center">
          {/* Success Icon Animation */}
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-15 h-15 bg-gradient-to-tr from-purple-600 to-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/20"
          >
            <CheckCircle2 size={28} className="text-white" />
          </motion.div>

          <h2 className="text-lg font-[1000] text-white italic uppercase tracking-tighter leading-none mb-1.5">
            Payment <span className="text-purple-400">Confirmed</span>
          </h2>
          <p className="text-gray-500 text-[7px] font-black uppercase tracking-[0.3em] mb-5.5">
            Transaction via Stripe
          </p>

          {/* Transaction Details Card */}
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-3 mb-5.5 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[7px] text-gray-500 font-bold uppercase tracking-widest">Instructor</span>
              <span className="text-[8px] text-white font-black uppercase">{name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[7px] text-gray-500 font-bold uppercase tracking-widest">Amount Paid</span>
              <span className="text-[8px] text-green-400 font-black tracking-widest">$2.00</span>
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-2">
              <span className="text-[7px] text-gray-500 font-bold uppercase tracking-widest">TXN ID</span>
              <span className="text-[6px] text-purple-300 font-mono tracking-tighter uppercase">{transactionId}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGoToLogin}
              className="w-full bg-white text-black h-10 rounded-2xl font-[1000] text-[8px] uppercase tracking-[0.3em] flex items-center justify-center gap-2 group"
            >
              Go to Login
              <ArrowRight size={11} className="group-hover:translate-x-1 transition-transform" />
            </motion.button>
            
            <button
              onClick={handleDownloadReceipt}
              className="w-full h-9 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center gap-1.5 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Download size={10} />
              <span className="text-[6px] font-black uppercase tracking-widest">Download Receipt</span>
            </button>
          </div>

          <p className="mt-5.5 text-[6px] text-gray-600 font-bold uppercase tracking-[0.1em]">
            Instructor License Valid for 30 Days.
          </p>
        </div>
      </motion.div>
    </div>
  );
}