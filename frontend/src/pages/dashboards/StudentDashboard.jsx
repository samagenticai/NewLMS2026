import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import {
  LayoutDashboard, PlayCircle, Video, ClipboardCheck,
  Award, User, LogOut, Bell, Search, Save, Camera, Trash2,
  ChevronLeft, ChevronRight, CreditCard, Sparkles, PlayIcon, Clock, BookOpen, Star
} from 'lucide-react';
import DashboardLogo from '../../components/DashboardLogo';
import StudentLiveClasses from './student/StudentLiveClasses';
import StudentQuizzes from './student/StudentQuizzes';
import StudentReviews from './student/StudentReviews';
import QuizAttempt from '../../pages/student/QuizAttempt';
import QuizResult from '../../pages/student/QuizResult';

const StudentDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [profileImg, setProfileImg] = useState(null); // Local preview
  const [profilePicture, setProfilePicture] = useState(''); // From backend
  const [selectedFile, setSelectedFile] = useState(null); // For upload
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const dropdownRef = useRef(null);

  const [profileData, setProfileData] = useState({
    firstName: '', lastName: '', fatherName: '', dob: '',
    cnic: '', country: '', nationality: '', city: '', phone: '', bio: ''
  });

  const [searchParams] = useSearchParams();
  const courseId = searchParams.get('courseId');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [completedQuiz, setCompletedQuiz] = useState(null);
  const [quizResult, setQuizResult] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);

  useEffect(() => {
    fetchProfile();
    if (courseId) {
      fetchSelectedCourse();
    }
  }, [courseId]);

  useEffect(() => {
    if (activeMenu === 'My Courses') {
      fetchEnrolledCourses();
    }
  }, [activeMenu]);

  const fetchSelectedCourse = async () => {
    try {
      const res = await axios.get(`/course/${courseId}`);
      setSelectedCourse(res.data);
    } catch (err) {
      console.error('Error fetching selected course:', err);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      setIsLoadingCourses(true);
      const res = await axios.get('/enrollment/student-courses');
      setEnrolledCourses(res.data || []);
    } catch (err) {
      console.error('Error fetching enrolled courses:', err);
      setEnrolledCourses([]);
    } finally {
      setIsLoadingCourses(false);
    }
  };

  const handleCompletePayment = async () => {
    try {
      setIsProcessingPayment(true);
      const res = await axios.post('/payment/create-course-session', { courseId });
      if (res.data.url) {
        window.location.href = res.data.url;
      }
    } catch (err) {
      console.error('Payment error:', err);
      alert(err.response?.data?.error || 'Failed to initiate payment');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/user/profile');
      const data = res.data;
      setProfileData({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        fatherName: data.fatherName || '',
        dob: data.dob ? data.dob.split('T')[0] : '',
        cnic: data.cnic || '',
        country: data.country || '',
        nationality: data.nationality || '',
        city: data.city || '',
        phone: data.phone || '',
        bio: data.bio || ''
      });
      setProfilePicture(data.profilePicture || '');
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImg(URL.createObjectURL(file));
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.keys(profileData).forEach(key => {
        formData.append(key, profileData[key]);
      });
      if (selectedFile) {
        formData.append('profilePicture', selectedFile);
      }

      await axios.put('/user/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Profile updated successfully!');
      fetchProfile(); // Refresh data
    } catch (err) {
      alert('Error updating profile');
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={22} /> },
    { name: 'My Courses', icon: <PlayCircle size={22} /> },
    { name: 'Quizzes', icon: <ClipboardCheck size={22} /> },
    { name: 'Live Classes', icon: <Video size={22} /> },
    { name: 'Reviews', icon: <Star size={22} /> },
    { name: 'Attendance', icon: <ClipboardCheck size={22} /> },
    { name: 'Certificates', icon: <Award size={22} /> },
  ];

  const openCourseQuizzes = (course) => {
    setSelectedCourse(course);
    setActiveMenu('Quizzes');
    setSelectedQuiz(null);
    setQuizResult(null);
    // Clear courseId from URL to prevent payment banner from showing
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('courseId');
    navigate(`?${newSearchParams.toString()}`, { replace: true });
  };

  const openQuizAttempt = (quiz) => {
    setSelectedQuiz(quiz);
    setQuizResult(null);
  };

  const handleQuizCompleted = (result) => {
    setQuizResult(result);
    setCompletedQuiz(selectedQuiz);
    setSelectedQuiz(null);
  };

  const closeQuiz = () => {
    setSelectedQuiz(null);
    setCompletedQuiz(null);
    setQuizResult(null);
  };

  return (
    <div className="flex h-screen bg-[#f8f9fb] overflow-hidden font-sans">

      {/* --- SIDEBAR --- */}
      <aside className={`h-full bg-[#1c1d1f] transition-all duration-300 ease-in-out ${isSidebarExpanded ? 'w-72' : 'w-20'} flex flex-col z-50 shadow-xl relative`}>
        <div className="p-6 flex items-center justify-center overflow-hidden h-20">
          <DashboardLogo isExpanded={isSidebarExpanded} role="student" />
        </div>

        {/* SIDEBAR TOGGLE BUTTON - CENTER RIGHT, blended with sidebar */}
        <button
          onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
          className="absolute right-0 top-1/2 transform -translate-y-1/2 w-8 h-8 flex items-center justify-center text-white bg-[#1c1d1f] hover:bg-[#232425] rounded-full transition-colors duration-300 z-50 border-l border-gray-700"
        >
          {isSidebarExpanded ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>

        <nav className="flex-1 px-3 mt-4 space-y-2 overflow-y-auto overflow-x-hidden custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => { setActiveMenu(item.name); setIsDropdownOpen(false); }}
              className={`flex items-center w-full p-3 rounded-lg transition-all ${activeMenu === item.name ? 'bg-purple-600 text-white shadow-lg' : 'text-white hover:bg-[#3e4143]'
                }`}
            >
              <div className="min-w-[32px] flex justify-center">{item.icon}</div>
              <span className={`ml-4 font-medium transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0'} whitespace-nowrap`}>{item.name}</span>
            </button>
          ))}
        </nav>
        <button
          onClick={logout}
          className="m-3 p-3 flex items-center text-red-400 hover:text-red-400 hover:bg-[#2d2f31] rounded-lg transition-all border-t border-gray-700 pt-5"
        >
          <div className="min-w-[32px] flex justify-center">
            <LogOut size={22} />
          </div>
          <span className={`ml-4 font-medium transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0'} whitespace-nowrap`}>
            Logout
          </span>
        </button>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm z-40">
          <div>
            <h1 className="font-bold text-gray-800 text-xl uppercase tracking-widest">STUDENT DASHBOARD</h1>
            <p className="text-sm text-gray-500 uppercase tracking-wide">{activeMenu}</p>
          </div>

          <div className="flex items-center space-x-6">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">{user?.name || user?.email}</p>
            </div>
            <div className="relative" ref={dropdownRef}>
              <div
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-10 h-10 rounded-full bg-[#1c1d1f] flex items-center justify-center text-white text-xs font-bold border-2 border-purple-500 shadow-sm cursor-pointer hover:scale-105 transition-transform overflow-hidden"
              >
                {profilePicture ? <img src={`http://localhost:5000/uploads/profiles/${profilePicture}`} className="w-full h-full object-cover" alt="Profile" /> : 'DA'}
              </div>

              {/* Y-AXIS VERTICAL DROPDOWN */}
              {isDropdownOpen && (
                <div className="absolute right-0 top-12 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200">
                  <button
                    onClick={() => { setActiveMenu('Profile'); setIsDropdownOpen(false); }}
                    className="flex items-center px-4 py-3 hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors border-b border-gray-50"
                  >
                    <User size={16} className="mr-3 text-purple-600" /> My Profile
                  </button>
                  <button
                    onClick={logout}
                    className="flex items-center px-4 py-3 hover:bg-red-50 text-red-600 text-sm font-semibold transition-colors"
                  >
                    <LogOut size={16} className="mr-3" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Section */}
        <section className="flex-1 overflow-y-auto p-8 bg-[#f8f9fb]">
          <div className="max-w-4xl mx-auto">

            {/* Selected Course Banner */}
            {selectedCourse && activeMenu === 'Dashboard' && !enrolledCourses.some(course => course._id === selectedCourse._id) && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 relative overflow-hidden bg-gradient-to-r from-[#1c1d1f] to-[#2d2f31] rounded-[2rem] p-8 shadow-2xl border border-white/5 group"
              >
                {/* Decorative background elements */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:bg-purple-600/20 transition-all duration-700" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 blur-[60px] translate-y-1/2 -translate-x-1/2" />

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white shadow-xl rotate-3 group-hover:rotate-0 transition-transform duration-500">
                      <Sparkles size={32} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-purple-500/30">
                          Action Required
                        </span>
                        <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Enrollment Pending</span>
                      </div>
                      <h2 className="text-2xl font-black text-white italic uppercase tracking-tight leading-none mb-2">
                        {selectedCourse.title}
                      </h2>
                      <p className="text-gray-400 text-sm font-medium">
                        Complete your payment to unlock full access and start learning.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <div className="text-right">
                      <span className="text-white/40 text-[10px] font-black uppercase tracking-widest block mb-1">Price</span>
                      <span className="text-3xl font-black text-white tracking-tighter">${selectedCourse.price}</span>
                    </div>
                    <button
                      onClick={handleCompletePayment}
                      disabled={isProcessingPayment}
                      className="group/btn relative px-8 py-3.5 bg-white text-black rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:shadow-white/10 transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <CreditCard size={16} />
                      <span>{isProcessingPayment ? 'Processing...' : 'Complete Payment'}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeMenu === 'Profile' ? (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-[#1c1d1f] p-10 text-white relative">
                  <h2 className="text-2xl font-black italic uppercase tracking-tight">Edit Profile</h2>
                  <p className="text-gray-400 text-sm">Manage your personal information and profile picture.</p>
                </div>

                <div className="p-8">
                  <form onSubmit={handleSubmit}>
                    {/* IMAGE UPLOAD SECTION */}
                    <div className="flex flex-col items-center -mt-20 mb-10">
                      <div className="relative group">
                        <div className="w-32 h-32 rounded-3xl border-4 border-white shadow-xl bg-gray-200 overflow-hidden">
                          {profileImg ? (
                            <img src={profileImg} className="w-full h-full object-cover" alt="Avatar" />
                          ) : profilePicture ? (
                            <img src={`http://localhost:5000/uploads/profiles/${profilePicture}`} className="w-full h-full object-cover" alt="Avatar" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-2xl">DA</div>
                          )}
                        </div>
                        <label className="absolute bottom-2 right-2 p-2 bg-purple-600 text-white rounded-lg cursor-pointer hover:bg-purple-700 shadow-lg transition-transform hover:scale-110">
                          <Camera size={18} />
                          <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
                        </label>
                      </div>
                      <p className="mt-3 text-xs font-bold text-gray-400 uppercase tracking-widest">Profile Picture</p>
                    </div>

                    {/* FORM FIELDS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                      <InputField label="First Name" name="firstName" value={profileData.firstName} onChange={handleProfileChange} placeholder="John" />
                      <InputField label="Last Name" name="lastName" value={profileData.lastName} onChange={handleProfileChange} placeholder="Doe" />
                      <InputField label="Father Name" name="fatherName" value={profileData.fatherName} onChange={handleProfileChange} placeholder="Full Name" />
                      <InputField label="Date of Birth" name="dob" type="date" value={profileData.dob} onChange={handleProfileChange} />
                      <InputField label="CNIC / B-Form" name="cnic" value={profileData.cnic} onChange={handleProfileChange} placeholder="42101-XXXXXXX-X" />
                      <InputField label="Phone Number" name="phone" value={profileData.phone} onChange={handleProfileChange} placeholder="+92 3XX XXXXXXX" />
                      <InputField label="Country" name="country" value={profileData.country} onChange={handleProfileChange} placeholder="Pakistan" />
                      <InputField label="City" name="city" value={profileData.city} onChange={handleProfileChange} placeholder="Karachi" />
                    </div>

                    <div className="mt-12 flex justify-end">
                      <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-12 py-3 rounded-xl font-bold flex items-center shadow-lg shadow-purple-200 transition-all hover:scale-105 active:scale-95">
                        <Save size={18} className="mr-2" /> Update Profile
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : activeMenu === 'Live Classes' ? (
              <StudentLiveClasses />
            ) : activeMenu === 'Reviews' ? (
              <StudentReviews />
            ) : activeMenu === 'Quizzes' ? (
              selectedQuiz ? (
                <QuizAttempt
                  quiz={selectedQuiz}
                  onSubmitResult={handleQuizCompleted}
                  onExit={closeQuiz}
                />
              ) : quizResult ? (
                <QuizResult
                  result={quizResult}
                  quiz={completedQuiz || { title: 'Quiz' }}
                  onClose={closeQuiz}
                />
              ) : (
                <StudentQuizzes
                  selectedCourse={selectedCourse}
                  onStartQuiz={openQuizAttempt}
                />
              )
            ) : activeMenu === 'My Courses' ? (
              <div>
                <div className="mb-8">
                  <h2 className="text-3xl font-black text-gray-900 italic mb-2">My Courses</h2>
                  <p className="text-gray-500">Continue learning with your enrolled courses</p>
                </div>

                {isLoadingCourses ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="text-lg text-gray-500">Loading your courses...</div>
                  </div>
                ) : enrolledCourses.length === 0 ? (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                    <PlayCircle size={48} className="mx-auto mb-4 text-gray-300" />
                    <h3 className="text-xl font-bold text-gray-800 mb-2">No Courses Yet</h3>
                    <p className="text-gray-500 mb-6">You haven't enrolled in any courses yet. Browse our catalog to get started.</p>
                    <button
                      onClick={() => navigate('/courses')}
                      className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
                    >
                      <PlayCircle size={18} />
                      Browse Courses
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {enrolledCourses.map((course) => (
                      <motion.div
                        key={course._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-[#111] border border-white/10 rounded-[1.5rem] overflow-hidden hover:border-white/20 hover:shadow-2xl hover:shadow-black/50 transition-all duration-300 group flex flex-col h-full"
                      >
                        {/* Course Thumbnail/Video Section */}
                        <div className="relative h-48 bg-[#0a0a0a] overflow-hidden">
                          {course.thumbnail ? (
                            <img
                              src={`http://localhost:5000/uploads/${course.thumbnail}`}
                              alt={course.title}
                              className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-75 transition-all duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center group-hover:brightness-75 transition-all duration-300">
                              <Video size={48} className="text-white/50" />
                            </div>
                          )}

                          {/* Overlay on Hover */}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-30" />

                          {/* Rating/Progress Badge */}
                          {course.progress !== undefined && (
                            <div className="absolute top-3 right-3 z-20 flex items-center gap-2 bg-black/70 backdrop-blur-md text-purple-400 text-xs font-bold px-3 py-1.5 rounded-full border border-purple-500/30">
                              <Clock size={12} />
                              {course.progress}%
                            </div>
                          )}
                        </div>

                        {/* Course Details Section */}
                        <div className="flex-1 p-5 flex flex-col justify-between">
                          <div>
                            <h3 className="font-black text-white mb-3 line-clamp-2 text-sm uppercase tracking-tight hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-400 hover:to-purple-400 transition-all">
                              {course.title}
                            </h3>

                            {/* Course Info */}
                            <div className="space-y-2 text-xs">
                              {course.teacher && (
                                <div className="flex items-center text-gray-400">
                                  <User size={14} className="mr-2 text-blue-400" />
                                  <span className="font-medium">{course.teacher.name}</span>
                                </div>
                              )}
                              {course.price && (
                                <div className="flex items-center text-purple-400 font-bold">
                                  <CreditCard size={14} className="mr-2" />
                                  ${course.price}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Progress Bar */}
                          {course.progress !== undefined && (
                            <div className="mt-4 pt-4 border-t border-white/10">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold text-gray-400">Learning Progress</span>
                                <span className="text-xs font-bold text-blue-400">{course.progress}%</span>
                              </div>
                              <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-all duration-500"
                                  style={{ width: `${course.progress}%` }}
                                />
                              </div>
                            </div>
                          )}

                          <div className="mt-5">
                            <button
                              onClick={() => openCourseQuizzes(course)}
                              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold transition"
                            >
                              <BookOpen size={16} />
                              View Quizzes
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center">
                <h1 className="text-4xl font-black text-gray-900 mb-2 italic">WELCOME TO DASHBOARD</h1>
                <p className="text-gray-500">Select an option from the sidebar or click your profile to begin.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

// Reusable Input Component
const InputField = ({ label, name, type = "text", placeholder, value, onChange }) => (
  <div className="space-y-1.5">
    <label className="text-xs font-black text-gray-400 uppercase tracking-wider ml-1">{label}</label>
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500/10 focus:border-purple-500 transition-all"
    />
  </div>
);

export default StudentDashboard;