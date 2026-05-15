import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthContext from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import BecomeTeacher from './components/BecomeTeacher';
import Loader from './components/Loader';

// Pages
import Hero from './components/Hero';
import Categories from './components/Categories';
import Instructors from './components/Instructors';
import StudentReviews from './components/StudentReviews';
import Partners from './components/Partners';
import CoursesPage from './components/CoursesPage';
import HowItWorks from './components/HowItWorks';
import CategoriesPage from './components/CategoriesPage';
import ContactPage from './components/ContactPage';
import CourseDetail from './pages/CourseDetail';
import StudentDashboard from './pages/dashboards/StudentDashboard';
import TeacherDashboard from './pages/dashboards/TeacherDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import WatchCourse from './pages/student/WatchCourse';
import QuizAttempt from './pages/student/QuizAttempt';
import QuizResult from './pages/student/QuizResult';
import Login from './pages/Login';
import Register from './pages/Register';
import PaymentSuccess from './pages/PaymentSuccess';
import CoursePaymentSuccess from './pages/CoursePaymentSuccess';
import RenewalSuccess from './pages/RenewalSuccess';
import LiveVirtual from './pages/categories/LiveVirtual';
import Offline from './pages/categories/Offline';
import OnCampus from './pages/categories/OnCampus';
import HomeTuition from './pages/categories/HomeTuition';
import GeminiChatbot from "./components/GeminiChatbot";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);
  console.log('ProtectedRoute:', { user: !!user, loading, allowedRoles });
  if (loading) {
    return <div className="flex h-screen items-center justify-center bg-[#050505] text-white">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const Home = () => (
  <>
    <Hero />
    <Categories />
    <Instructors />
    <StudentReviews />
    {/* Contact Section Header */}
    <section className="py-20 bg-[#050505] text-center">
      <div className="max-w-3xl mx-auto px-6">
        <h2 className="text-5xl md:text-6xl font-black italic uppercase tracking-tighter mb-6 text-white pb-2 overflow-visible">
          Get In <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 pr-4">Touch</span>
        </h2>
        <p className="text-gray-400 text-lg font-medium tracking-wide">
          Have questions or want to collaborate? We'd love to hear from you. Drop us a message and we'll be in touch shortly.
        </p>
      </div>
    </section>

    {/* Contact Form Section */}
    <section className="py-16 bg-[#050505]">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-[#0A0A0A] border border-white/5 rounded-[3rem] p-8 md:p-12 shadow-2xl relative overflow-hidden group">
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-blue-500/10 blur-[80px] group-hover:bg-blue-500/20 transition-all duration-700" />
          <div className="relative z-10">
            <h3 className="text-3xl font-black italic uppercase tracking-tighter mb-2 text-white">Send us a message</h3>
            <p className="text-gray-400 text-sm mb-10">Fill out the form below and we'll get back to you within 24 hours.</p>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Full Name *</label>
                  <input type="text" placeholder="Your full name" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-gray-600 text-sm text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Email Address *</label>
                  <input type="email" placeholder="your.email@example.com" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-gray-600 text-sm text-white" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Company Name</label>
                  <input type="text" placeholder="Your company name" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-gray-600 text-sm text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Phone Number</label>
                  <input type="text" placeholder="Your phone number" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-gray-600 text-sm text-white" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Message *</label>
                <textarea rows="4" placeholder="Tell us about your project and how we can help..." className="w-full bg-white/5 border border-white/10 rounded-[2rem] py-4 px-6 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-gray-600 text-sm resize-none text-white"></textarea>
              </div>
              <button type="submit" className="group/btn relative w-full px-8 py-5 bg-transparent overflow-hidden rounded-2xl border border-white/10 transition-all duration-300 hover:border-blue-500/50 hover:shadow-[0_0_40px_rgba(59,130,246,0.2)] mt-4">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-500 ease-out" />
                <div className="relative flex items-center justify-center gap-3">
                  <span className="text-xs font-black text-white uppercase tracking-[0.4em]">Send Message</span>
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
    <Partners />
  </>
);

const AppContent = () => {
  const { loading, user } = useContext(AuthContext);
  const location = useLocation();
  console.log('AppContent:', { pathname: location.pathname, loading, user: !!user });
  const isDashboard = location.pathname.includes('/dashboard') || location.pathname.includes('/student/quiz');
  const hideFooter = location.pathname.startsWith('/course/');

  return (
    <div className="min-h-screen">
      {/* {loading && <Loader />} */}
      {!isDashboard && <Navbar />}
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* FIXED: Path name matches Navbar link exactly */}
        <Route path="/become-teacher" element={<BecomeTeacher />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/course-payment-success" element={<CoursePaymentSuccess />} />
        <Route path="/renewal-success" element={<RenewalSuccess />} />
        <Route path="/course/:id" element={<CourseDetail />} />

        {/* Categories Routes */}
        <Route path="/category/live-virtual" element={<LiveVirtual />} />
        <Route path="/category/offline" element={<Offline />} />
        <Route path="/category/on-campus" element={<OnCampus />} />
        <Route path="/category/home-tuition" element={<HomeTuition />} />

        {/* Dashboards */}
        <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/watch/:courseId" element={<ProtectedRoute allowedRoles={['student']}><WatchCourse /></ProtectedRoute>} />
        <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      </Routes>
      {!isDashboard && !hideFooter && <Footer />}

      {/* ✅ Gemini Chatbot — Poori app mein available (Dashboard pe nahi) */}
      {!isDashboard && <GeminiChatbot />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;