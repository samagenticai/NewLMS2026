import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Mail, Lock, User, CreditCard, CheckCircle2, Download, Globe, Search, ChevronDown } from 'lucide-react';
import axios from 'axios';

export default function Register() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialRole = location.state?.role || 'student';
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [teacherTermsAgreed, setTeacherTermsAgreed] = useState(false);
  const [showPaymentSuccessModal, setShowPaymentSuccessModal] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('LIVE VIRTUAL');
  const [emailError, setEmailError] = useState('');
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [country, setCountry] = useState(''); // Initial empty for "Select Your Country" placeholder
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const navigate = useNavigate();
  const { login, register } = useAuth();
  const dropdownRef = useRef(null);
  const courseId = searchParams.get('courseId');

  useEffect(() => {
    if (courseId) {
      setRole('student');
    }
  }, [courseId]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Check if email already exists
  const checkEmailExists = async (emailToCheck) => {
    if (!emailToCheck) {
      setEmailError('');
      return false;
    }

    setCheckingEmail(true);
    try {
      const response = await axios.post('http://localhost:5000/auth/check-email', {
        email: emailToCheck
      });
      if (response.data.exists) {
        setEmailError('❌ This email is already registered. Please use a different email.');
        setCheckingEmail(false);
        return true;
      } else {
        setEmailError('');
        setCheckingEmail(false);
        return false;
      }
    } catch (err) {
      console.error('Error checking email:', err);
      setEmailError('');
      setCheckingEmail(false);
      return false;
    }
  };

  const completeRegistration = async (name, email, password, category, country) => {
    console.log('completeRegistration called with category:', category, 'country:', country);
    try {
      const resp = await axios.post('http://localhost:5000/payment/register-with-payment', {
        name,
        email,
        password,
        category,
        country
      });
      console.log('register-with-payment response', resp.data);
      // Registration successful, show success modal
      const txnId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
      setTransactionId(txnId);
      setShowPaymentSuccessModal(true);
    } catch (err) {
      console.warn('Registration API call failed:', err.response?.data || err.message);
      alert('Registration failed. Please try again.');
    }
  };

  useEffect(() => {
    const payment = searchParams.get('payment');
    if (payment === 'success') {
      const nameParam = searchParams.get('name');
      const emailParam = searchParams.get('email');
      const passwordParam = searchParams.get('password');
      const roleParam = searchParams.get('role');
      const categoryParam = searchParams.get('category');

      if (nameParam && emailParam && passwordParam && roleParam === 'teacher') {
        const countryParam = searchParams.get('country');
        // Set selected category from URL params
        console.log('Payment success detected, categoryParam:', categoryParam, 'countryParam:', countryParam);
        setSelectedCategory(categoryParam);
        if (countryParam) setCountry(countryParam);
        // Complete registration (include category and country)
        completeRegistration(nameParam, emailParam, passwordParam, categoryParam, countryParam);
      }
    }
  }, [searchParams]);

  const handleDownloadReceipt = () => {
    const nameParam = searchParams.get('name');
    const content = `
PAYMENT RECEIPT
===============

Teacher Registration Payment Confirmation

Instructor Name: ${nameParam}
Amount Paid: $2.00
Transaction ID: ${transactionId}
Status: Payment Successful
Payment Gateway: Stripe
Date: ${new Date().toLocaleString()}

Terms: Instructor License Valid for 3 Minutes.
Commission Structure: 60% to Teacher, 40% to Platform

Thank you for registering as an instructor!
    `.trim();

    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `receipt_${transactionId}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const roleStyles = {
    student: {
      color: 'text-blue-400',
      accent: 'bg-blue-600',
      image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=1000&auto=format&fit=crop',
    },
    teacher: {
      color: 'text-purple-400',
      accent: 'bg-purple-600',
      image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1000&auto=format&fit=crop',
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!country) return alert('Please select your country');
    if (password !== confirmPassword) return alert('Passwords do not match');

    if (role === 'teacher') {
      // Check if email already exists before showing modal
      const emailExists = await checkEmailExists(email);
      if (emailExists) {
        return;
      }
      setShowTeacherModal(true);
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password, role, country);
      // Auto login after registration
      const user = await login(email, password);
      if (courseId) {
        navigate(`/student/dashboard?courseId=${courseId}`);
      } else {
        navigate(`/${role}/dashboard`);
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedPayment = async () => {
    if (!country) return alert('Please select your country');
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/payment/create-checkout-session', {
        name,
        email,
        password,
        category: selectedCategory,
        country: country
      });
      const successUrl = new URL(response.data.url);
      successUrl.searchParams.append('country', country);
      window.location.href = successUrl.toString();
    } catch (error) {
      console.error('Payment error:', error);
      alert(error.response?.data?.error || 'Payment failed');
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden font-sans">
      {/* left half with image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <AnimatePresence mode="wait">
          <motion.img
            key={roleStyles[role].image}
            src={roleStyles[role].image}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/80" />
        <div className="absolute inset-0 flex flex-col justify-center items-start p-14">
          <h1 className="text-5xl font-extrabold leading-tight text-white">
            Become a <span className={`${roleStyles[role].color}`}>{role}</span>
          </h1>
          <p className="mt-3 text-base text-gray-200 max-w-md">
            Elevate your learning experience or share your expertise with the world.
          </p>
        </div>
      </div>

      {/* right half with form card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#050507] pt-21 lg:pt-18 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-[#111114] rounded-3xl shadow-xl p-7 w-full max-w-md max-h-[calc(100vh-5rem)] overflow-y-auto scrollbar-custom"
        >
          <h2 className="text-xl font-extrabold text-white mb-1.5">
            Create Account
          </h2>
          <p className="text-sm text-gray-400 mb-4">
            Already have an account?{' '}
            <Link to={courseId ? `/login?returnTo=/student/dashboard?courseId=${courseId}` : "/login"} className="text-indigo-600 hover:underline">
              Login
            </Link>
          </p>



          {/* role selector */}
          {!courseId && (
            <div className="flex bg-[#111114] rounded-full p-1 mb-5.5">
              {['student', 'teacher'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex-1 py-1.5 text-center text-sm font-medium rounded-full transition-colors cursor-pointer
                    ${role === r
                      ? `${roleStyles[r].accent} text-white shadow`
                      : 'text-gray-400 hover:bg-gray-700'}`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  type="text"
                  placeholder="Enter your full name"
                  className="w-full bg-[#222225] border border-gray-600 rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="Enter your email address"
                  className="w-full bg-[#222225] border border-gray-600 rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">
                Country
              </label>
              <div className="relative" ref={dropdownRef}>
                <div
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full bg-[#222225] border border-gray-600 rounded-lg py-2 pl-10 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/20 transition-all cursor-pointer flex items-center justify-between"
                >
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <span className={country ? 'text-white' : 'text-gray-500'}>
                    {country || 'Select Your Country'}
                  </span>
                  <ChevronDown className={`text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} size={14} />
                </div>

                <AnimatePresence>
                  {isDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute left-0 right-0 bottom-full mb-1 bg-[#1a1a1d] border border-gray-600 rounded-lg shadow-2xl z-[100] overflow-hidden"
                    >
                      <div className="p-2 border-b border-gray-600">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" size={12} />
                          <input
                            type="text"
                            placeholder="Search country..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-[#111114] border border-gray-700 rounded-md py-1.5 pl-8 pr-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                      </div>

                      <div className="max-h-52 overflow-y-auto scrollbar-custom">
                        {[
                          "Pakistan", "India", "United States", "United Kingdom", "United Arab Emirates",
                          "Saudi Arabia", "Canada", "Australia", "Afghanistan", "Albania", "Algeria",
                          "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Austria",
                          "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus",
                          "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina",
                          "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
                          "Cambodia", "Cameroon", "Cape Verde", "Central African Republic", "Chad",
                          "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia",
                          "Cuba", "Cyprus", "Czech Republic", "Denmark", "Djibouti", "Dominica",
                          "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea",
                          "Eritrea", "Estonia", "Ethiopia", "Fiji", "Finland", "France", "Gabon",
                          "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala",
                          "Guinea", "Guyana", "Haiti", "Honduras", "Hong Kong", "Hungary", "Iceland",
                          "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan",
                          "Jordan", "Kazakhstan", "Kenya", "Kuwait", "Kyrgyzstan", "Laos", "Latvia",
                          "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania",
                          "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta",
                          "Mauritania", "Mauritius", "Mexico", "Moldova", "Monaco", "Mongolia",
                          "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nepal",
                          "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "Norway",
                          "Oman", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines",
                          "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Samoa",
                          "San Marino", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore",
                          "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa",
                          "South Korea", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden",
                          "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand",
                          "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan",
                          "Tuvalu", "Uganda", "Ukraine", "Uruguay", "Uzbekistan", "Vanuatu",
                          "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe", "Other"
                        ].filter(c => c.toLowerCase().includes(searchTerm.toLowerCase())).map(c => (
                          <div
                            key={c}
                            onClick={() => {
                              setCountry(c);
                              setIsDropdownOpen(false);
                              setSearchTerm('');
                            }}
                            className={`px-4 py-2.5 text-sm cursor-pointer transition-colors hover:bg-white/5
                              ${country === c ? 'bg-purple-600/20 text-purple-400 font-semibold' : 'text-gray-400'}`}
                          >
                            {c}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {emailError && (
              <div className="text-red-400 text-xs font-semibold px-2">
                {emailError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    placeholder="Create password"
                    className="w-full bg-[#222225] border border-gray-600 rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 ml-1">
                  Confirm
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    type="password"
                    placeholder="Confirm password"
                    className="w-full bg-[#222225] border border-gray-600 rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center items-center gap-2 py-2 rounded-lg font-semibold text-white transition cursor-pointer
                ${roleStyles[role].accent} ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-90'}`}
            >
              {loading ? 'Processing...' : `Register as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
              <ArrowRight size={14} />
            </button>
          </form>
        </motion.div>
      </div>

      {/* Teacher Modal */}
      <AnimatePresence>
        {showTeacherModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#111114] rounded-3xl shadow-xl p-6 w-full max-w-4xl mx-4 max-h-[95vh] overflow-y-auto scrollbar-custom"
            >
              <h3 className="text-lg font-extrabold text-white mb-2.5">Teacher Agreement</h3>

              {emailError && (
                <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                  {emailError}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-4">
                {/* Terms Section - Left Side */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-300 mb-3">Terms & Conditions</h4>
                  <div className="bg-[#222225] border border-gray-600 rounded-lg p-3 space-y-2 text-sm text-gray-300">
                    <ul className="list-disc list-inside space-y-1.5 text-gray-400">
                      <li>Teachers must maintain professional conduct at all times</li>
                      <li>Content must be original and not violate copyright laws</li>
                      <li>A one-time registration fee of $2.00 is required to activate your teacher account</li>
                      <li>You will earn 60% commission from student course purchases</li>
                      <li>Platform takes 40% commission for hosting and support services</li>
                      <li>Payouts are processed monthly</li>
                      <li>You agree to the platform's code of conduct and content guidelines</li>
                    </ul>
                  </div>
                </div>

                {/* Category Selection - Right Side */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-300 mb-3">Select Your Teaching Category *</h4>
                  <div className="space-y-2">
                    {[
                      { id: 'LIVE VIRTUAL', name: 'LIVE VIRTUAL', label: 'Zoom Interactive' },
                      { id: 'OFFLINE', name: 'OFFLINE', label: 'Recorded Lectures' },
                      { id: 'ON-CAMPUS', name: 'ON-CAMPUS', label: 'Physical Hub' },
                      { id: 'HOME TUITION', name: 'HOME TUITION', label: 'Personal Tutor' }
                    ].map((category) => (
                      <label key={category.id} className="flex items-center space-x-3 p-3 bg-[#222225] border border-gray-600 rounded-lg cursor-pointer hover:bg-[#2a2a2d] transition-colors">
                        <input
                          type="radio"
                          name="category"
                          value={category.name}
                          checked={selectedCategory === category.name}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          className="h-4 w-4 text-purple-600 border-gray-600 focus:ring-purple-500"
                        />
                        <div>
                          <span className="text-white font-medium">{category.label}</span>
                          <span className="text-gray-400 text-sm block">
                            {category.name === 'LIVE VIRTUAL' && 'Connect live with students through Zoom'}
                            {category.name === 'OFFLINE' && 'Upload recorded lectures for anytime access'}
                            {category.name === 'ON-CAMPUS' && 'Conduct physical lab sessions on campus'}
                            {category.name === 'HOME TUITION' && 'Provide personalized home tutoring'}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <label className="flex items-center text-sm text-gray-400 mb-4">
                <input
                  type="checkbox"
                  checked={teacherTermsAgreed}
                  onChange={(e) => setTeacherTermsAgreed(e.target.checked)}
                  className="mr-3 h-3 w-3 text-indigo-600 border-gray-600 rounded focus:ring-indigo-500"
                />
                I agree to all teacher terms and conditions
              </label>

              <div className="space-y-2">
                <button
                  onClick={handleProceedPayment}
                  disabled={!teacherTermsAgreed || !selectedCategory || loading || !!emailError || checkingEmail}
                  className={`w-full flex justify-center items-center gap-2 py-2 rounded-lg font-semibold text-white transition bg-purple-600 cursor-pointer ${teacherTermsAgreed && selectedCategory && !emailError && !checkingEmail ? 'hover:opacity-90' : 'opacity-50 cursor-not-allowed'}`}
                >
                  {loading ? 'Processing...' : checkingEmail ? 'Checking email...' : 'Proceed for Payment'}
                  <ArrowRight size={14} />
                </button>

                <button
                  onClick={() => {
                    setShowTeacherModal(false);
                    setTeacherTermsAgreed(false);
                  }}
                  className="w-full py-2 rounded-lg font-semibold text-gray-400 border border-gray-600 hover:bg-[#222225] transition cursor-pointer"
                >
                  Back
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Success Modal */}
      <AnimatePresence>
        {showPaymentSuccessModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#111114] rounded-3xl shadow-xl p-6 w-full max-w-md mx-4"
            >
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="w-16 h-16 bg-gradient-to-tr from-purple-600 to-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/20"
                >
                  <CheckCircle2 size={32} className="text-white" />
                </motion.div>

                <h2 className="text-xl font-extrabold text-white mb-2">
                  Payment Confirmed
                </h2>
                <p className="text-gray-400 text-sm mb-4">
                  Your teacher account has been activated!
                </p>

                <div className="bg-[#222225] border border-gray-600 rounded-lg p-3 mb-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Amount Paid</span>
                    <span className="text-sm text-green-400 font-black">$2.00</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-gray-600 pt-2">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">TXN ID</span>
                    <span className="text-xs text-purple-300 font-mono">{transactionId}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-gray-600 pt-2">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Category</span>
                    <span className="text-xs text-blue-300 font-medium">{selectedCategory}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setShowPaymentSuccessModal(false);
                      navigate('/login');
                    }}
                    className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                  >
                    Go to Login
                    <ArrowRight size={16} />
                  </button>

                  <button
                    onClick={handleDownloadReceipt}
                    className="w-full bg-transparent border border-gray-600 text-gray-400 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Download size={14} />
                    Download Receipt
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}