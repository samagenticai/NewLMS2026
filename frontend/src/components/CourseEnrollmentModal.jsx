import React, { useState, useContext } from 'react';
import axios from 'axios';
import { Loader, X, Eye, EyeOff, Mail, Lock, User, Phone, MapPin, UserPlus } from 'lucide-react';
import AuthContext from '../context/AuthContext';

const CourseEnrollmentModal = ({ course, onClose, onSuccess }) => {
  const { user, login } = useContext(AuthContext);
  
  // ❌ Teachers cannot enroll in courses
  if (user && user.role === 'teacher') {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-white/10 bg-[#080808]">
            <h2 className="text-xl font-bold text-white">Cannot Enroll</h2>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition">
              <X size={20} className="text-white/60" />
            </button>
          </div>
          <div className="p-6 text-center space-y-4">
            <div className="text-5xl">🚫</div>
            <p className="text-white text-lg font-semibold">Teachers Cannot Enroll</p>
            <p className="text-white/60 text-sm">
              Teachers can only create and manage their own courses. You cannot enroll as a student in courses.
            </p>
            <button
              onClick={onClose}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const [step, setStep] = useState(user ? 'payment' : 'choice'); // choice, login, register or payment
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  // Register form state
  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    password: '',
    confirmPassword: ''
  });

  // Login form state
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  // Handle registration
  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validation
      if (!registerData.firstName || !registerData.lastName) {
        throw new Error('First and last name are required');
      }
      if (!registerData.email) {
        throw new Error('Email is required');
      }
      if (registerData.password !== registerData.confirmPassword) {
        throw new Error('Passwords do not match');
      }
      if (registerData.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      // Register user
      const response = await axios.post('/auth/register', {
        firstName: registerData.firstName,
        lastName: registerData.lastName,
        email: registerData.email,
        phone: registerData.phone || '',
        city: registerData.city || '',
        password: registerData.password,
        role: 'student'
      });

      // Auto login after registration
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        login(response.data.user, response.data.token);
        setStep('payment');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validation
      if (!loginData.email || !loginData.password) {
        throw new Error('Email and password are required');
      }

      // Login user
      const response = await axios.post('/auth/login', {
        email: loginData.email,
        password: loginData.password
      });

      // Check if user is a student
      if (response.data.user.role !== 'student') {
        throw new Error('Only students can enroll in courses');
      }

      // Auto login
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        login(response.data.user, response.data.token);
        setStep('payment');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle Stripe payment
  const handleStripePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      if (!user) {
        throw new Error('User not authenticated');
      }

      const response = await axios.post('/payment/create-course-checkout-session', {
        courseId: course._id,
        studentId: user._id,
        amount: course.price
      });

      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (step === 'login') {
      setLoginData(prev => ({
        ...prev,
        [name]: value
      }));
    } else {
      setRegisterData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-[#080808]">
          <h2 className="text-xl font-bold text-white">
            {step === 'choice' ? 'How do you want to continue?' : step === 'login' ? 'Login to Your Account' : step === 'register' ? 'Create Account' : 'Complete Payment'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg transition"
          >
            <X size={20} className="text-white/60" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Course Info */}
          <div className="bg-white/5 border border-white/10 rounded-lg p-4">
            <h3 className="text-white font-semibold text-sm mb-2 line-clamp-2">
              {course.title}
            </h3>
            <div className="flex items-center justify-between">
              <p className="text-white/60 text-sm">by {course.teacher?.name || 'Unknown'}</p>
              <p className="text-blue-400 font-bold text-lg">${course.price}</p>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3">
              {error}
            </div>
          )}

          {/* Choice Step - Login or Register */}
          {step === 'choice' && (
            <div className="space-y-3">
              <button
                onClick={() => { setStep('login'); setError(null); }}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
              >
                <User size={18} />
                <span>Login to Existing Account</span>
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-[#0a0a0a] text-white/40">or</span>
                </div>
              </div>

              <button
                onClick={() => { setStep('register'); setError(null); }}
                className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
              >
                <UserPlus size={18} />
                <span>Create New Account</span>
              </button>

              <p className="text-center text-white/40 text-xs">
                Choose one option to proceed with course enrollment
              </p>
            </div>
          )}

          {/* Register Step */}
          {step === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <button
                type="button"
                onClick={() => { setStep('choice'); setError(null); }}
                className="text-xs text-blue-400 hover:text-blue-300 underline mb-2 flex items-center gap-1"
              >
                ← Back
              </button>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                    First Name *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={registerData.firstName}
                    onChange={handleInputChange}
                    placeholder="John"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={registerData.lastName}
                    onChange={handleInputChange}
                    placeholder="Doe"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                  <Mail size={12} className="inline mr-1" /> Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={registerData.email}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                  <Phone size={12} className="inline mr-1" /> Phone (Optional)
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={registerData.phone}
                  onChange={handleInputChange}
                  placeholder="+92 3XX XXXXXXX"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                  <MapPin size={12} className="inline mr-1" /> City (Optional)
                </label>
                <input
                  type="text"
                  name="city"
                  value={registerData.city}
                  onChange={handleInputChange}
                  placeholder="Karachi"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                  <Lock size={12} className="inline mr-1" /> Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={registerData.password}
                    onChange={handleInputChange}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60 transition"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                  Confirm Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={registerData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm password"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader size={16} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Create Account & Continue'
                )}
              </button>

              <p className="text-center text-white/40 text-xs">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setStep('login'); setError(null); }}
                  className="text-blue-400 hover:text-blue-300 underline font-semibold"
                >
                  Login here
                </button>
              </p>
            </form>
          )}

          {/* Login Step */}
          {step === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <button
                type="button"
                onClick={() => { setStep('choice'); setError(null); }}
                className="text-xs text-blue-400 hover:text-blue-300 underline mb-2 flex items-center gap-1"
              >
                ← Back
              </button>

              <div>
                <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                  <Mail size={12} className="inline mr-1" /> Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                  disabled={loading}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase">
                  <Lock size={12} className="inline mr-1" /> Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={loginData.password}
                    onChange={handleInputChange}
                    placeholder="Enter your password"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 transition"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60 transition"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader size={16} className="animate-spin" />
                    Logging in...
                  </>
                ) : (
                  'Login & Continue'
                )}
              </button>

              <p className="text-center text-white/40 text-xs">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setStep('register'); setError(null); }}
                  className="text-blue-400 hover:text-blue-300 underline font-semibold"
                >
                  Create one here
                </button>
              </p>
            </form>
          )}

          {/* Payment Step */}
          {step === 'payment' && (
            <div className="space-y-4">
              <div className="bg-white/10 border border-white/20 rounded-lg p-4">
                <p className="text-white/60 text-sm mb-3">
                  You're about to enroll in this course. Click the button below to proceed to secure payment.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-white">
                    <span>Course Price:</span>
                    <span className="font-bold">${course.price}</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                <p className="text-blue-400 text-xs">
                  💳 Secure payment powered by Stripe. Your payment information is encrypted.
                </p>
              </div>

              {loading && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                  <p className="text-green-400 text-xs">
                    ✓ You will be redirected to Stripe for secure payment. After successful payment, you'll be automatically enrolled and redirected to your dashboard.
                  </p>
                </div>
              )}

              <button
                onClick={handleStripePayment}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader size={18} className="animate-spin" />
                    Redirecting to Payment...
                  </>
                ) : (
                  `Pay $${course.price} & Enroll Now`
                )}
              </button>

              <button
                onClick={onClose}
                className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold py-2 rounded-lg transition"
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseEnrollmentModal;
