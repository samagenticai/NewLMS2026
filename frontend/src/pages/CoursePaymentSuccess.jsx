import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, PlayCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

export default function CoursePaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const sessionId = searchParams.get('session_id');
  const courseId = searchParams.get('courseId');

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        if (!sessionId || !courseId) {
          throw new Error('Missing payment session information');
        }

        const response = await axios.post('/payment/process-course-payment', {
          session_id: sessionId,
          courseId: courseId
        });

        console.log('Payment processed:', response.data);
        setLoading(false);
      } catch (err) {
        console.error('Verification failed:', err);
        setError(err.response?.data?.error || err.message || 'Payment verification failed');
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId, courseId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#050507]">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <div className="text-white text-center">
          <div className="text-xl font-bold mb-2 uppercase tracking-widest italic">Verifying Enrollment</div>
          <div className="text-sm text-gray-500 font-medium">Please wait while we confirm your payment...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050507] p-6">
        <div className="max-w-md w-full text-center bg-[#0A0A0A] border border-red-500/20 rounded-[2.5rem] p-10 shadow-2xl">
          <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <span className="text-red-500 text-4xl font-black">!</span>
          </div>
          <h2 className="text-2xl font-black text-white italic uppercase tracking-tight mb-4">Enrollment Error</h2>
          <p className="text-gray-400 mb-8 leading-relaxed">{error}</p>
          <button 
            onClick={() => navigate('/student/dashboard')}
            className="w-full py-4 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-[0.3em] hover:bg-gray-200 transition-all"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-8 bg-[#050507] relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-xl bg-[#0A0A0A] border border-white/5 rounded-[3rem] p-12 shadow-2xl relative z-10 text-center overflow-hidden group"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        
        <div className="relative z-10">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/20"
          >
            <CheckCircle2 size={48} className="text-white" />
          </motion.div>

          <h2 className="text-4xl font-extrabold text-white italic uppercase tracking-tighter leading-none mb-4">
            Welcome to the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Class</span>
          </h2>
          <p className="text-gray-500 text-xs font-black uppercase tracking-[0.4em] mb-10">
            Enrollment Confirmed & Verified
          </p>

          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/student/dashboard')}
              className="w-full bg-white text-black py-5 rounded-2xl font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-3 group/btn shadow-xl shadow-white/5"
            >
              <PlayCircle size={18} />
              <span>Go to Dashboard</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </div>

          <p className="mt-10 text-[10px] text-gray-700 font-bold uppercase tracking-widest">
            You can now access all course materials, lectures, and assignments.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
