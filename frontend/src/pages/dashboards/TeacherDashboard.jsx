import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import {
  LayoutDashboard, Upload, Video, Radio, Users,
  CheckCircle, FileText, MessageSquare, User, LogOut, Bell, Search, Save, Camera, Trash2,
  ChevronLeft, ChevronRight, FolderOpen, ChevronDown, Tag, HelpCircle, TrendingUp, Star
} from 'lucide-react';
import DashboardLogo from '../../components/DashboardLogo';

// Import all teacher dashboard pages
import Dashboard from './teacher/Dashboard';

import UploadCourse from './teacher/UploadCourse';
import VideoLibrary from './teacher/VideoLibrary';
import LiveClasses from './teacher/LiveClasses';
import Assignments from './teacher/Assignments';
import Attendance from './teacher/Attendance';
import Students from './teacher/Students';
import Quiz from './teacher/Quiz';
import Earnings from './teacher/Earnings';
import Reviews from './teacher/Reviews';
import LicenseRenewalModal from '../../components/LicenseRenewalModal';
import CategoriesSelectionModal from '../../components/CategoriesSelectionModal';

const CountdownTimer = ({ expiry, onExpire }) => {
  const [timeLeft, setTimeLeft] = useState('00:00');

  useEffect(() => {
    if (!expiry) return;

    let isExpiredHandled = false;
    const updateTimer = () => {
      const remaining = Math.max(0, new Date(expiry).getTime() - Date.now());
      if (remaining === 0) {
        setTimeLeft('00:00');
        if (!isExpiredHandled && onExpire) {
          isExpiredHandled = true;
          onExpire();
        }
        return;
      }
      const secs = Math.floor(remaining / 1000);
      setTimeLeft(`${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, '0')}`);
    };

    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);
    return () => clearInterval(intervalId);
  }, [expiry]); // Omitted onExpire from dependencies to avoid loop if it changes

  return <span>{timeLeft}</span>;
};

const TeacherDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [profileImg, setProfileImg] = useState(null); // Local preview
  const [profilePicture, setProfilePicture] = useState(''); // From backend
  const [selectedFile, setSelectedFile] = useState(null); // For upload
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [unlockedCategories, setUnlockedCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('LIVE VIRTUAL');

  // if auth context already has category info (e.g. after login)
  // seed the state so the UI doesn't flash defaults.
  useEffect(() => {
    if (user && user.role === 'teacher') {
      if (user.unlockedCategories && user.unlockedCategories.length > 0) {
        setUnlockedCategories(user.unlockedCategories);
      }
      if (user.activeCategory) {
        setActiveCategory(user.activeCategory);
      }
    }
  }, [user]);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);
  const dropdownRef = useRef(null);
  const categoryDropdownRef = useRef(null);

  const [profileData, setProfileData] = useState({
    firstName: '', lastName: '', fatherName: '', dob: '',
    cnic: '', country: '', nationality: '', city: '', phone: '', bio: ''
  });
  const [showRenewalModal, setShowRenewalModal] = useState(false);
  const loaderRef = useRef(null); // DOM node for spinner toggle
  const processingUrlRef = useRef(false);

  // Logic to safely handle data fetching and unlocks sequentially
  useEffect(() => {
    const handleInitialLoad = async () => {
      if (!user) return;
      if (processingUrlRef.current) return;
      processingUrlRef.current = true;

      const params = new URLSearchParams(window.location.search);
      const stripeSuccess = params.get('category_unlock');
      const categoryName = params.get('categoryName');

      let unlockedSuccessfully = false;
      if (stripeSuccess === 'success' && categoryName) {
        try {
          const response = await axios.post('/user/unlock-category', { categoryName });
          console.log('Category unlocked successfully:', response.data);

          setUnlockedCategories(response.data.unlockedCategories || []);
          setActiveCategory(response.data.activeCategory || 'LIVE VIRTUAL');
          unlockedSuccessfully = true;

          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (err) {
          console.error('Error unlocking category:', err);
        }
      }

      const unlockAllSuccess = params.get('unlock_all');
      const categoriesParam = params.get('categories');
      if (unlockAllSuccess === 'success' && categoriesParam) {
        try {
          const catArray = categoriesParam.split(',');
          const response = await axios.post('/user/unlock-categories', { categories: catArray });
          console.log('Bulk categories unlocked successfully:', response.data);

          setUnlockedCategories(response.data.unlockedCategories || []);
          setActiveCategory(response.data.activeCategory || 'LIVE VIRTUAL');
          unlockedSuccessfully = true;

          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (err) {
          console.error('Error bulk unlocking categories:', err);
        }
      }

      // If we didn't just unlock, fetch categories from backend so we get the accurate list
      if (!unlockedSuccessfully && user.role === 'teacher') {
        const hasUnlocksInContext = user.unlockedCategories && user.unlockedCategories.length > 0;
        if (!hasUnlocksInContext) {
          await fetchCategories();
        } else {
          setUnlockedCategories(user.unlockedCategories);
          setActiveCategory(user.activeCategory || 'LIVE VIRTUAL');
        }
      }

      await fetchProfile();
      await checkLicense();
    };

    handleInitialLoad();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/user/profile');
      // Optionally sync additional profile data if needed
      // setProfileData(res.data); // if you store it locally
      return res.data;
    } catch (err) {
      console.error('Error fetching profile:', err);
      return null;
    }
  };

  const checkLicense = async (showLoader = true, currentActiveCategory = activeCategory) => {
    try {
      if (showLoader && loaderRef.current) loaderRef.current.style.display = 'flex';
      const res = await axios.get('/me');
      const userData = res.data;

      let latestCategories = userData.unlockedCategories || [];
      if (latestCategories.length > 0) {
        setUnlockedCategories(latestCategories);
      }

      // Check if the currently active category has expired
      const activeCatData = latestCategories.find(c => c.name === currentActiveCategory);
      const isActiveExpired = activeCatData && new Date(activeCatData.licenseExpiry).getTime() <= Date.now();

      if (isActiveExpired) {
        setShowRenewalModal(true);
      } else {
        setShowRenewalModal(false);
      }
    } catch (err) {
      console.error('Error checking license:', err);
    } finally {
      if (showLoader && loaderRef.current) loaderRef.current.style.display = 'none';
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/user/categories');
      const data = res.data || {};
      const unlockedCategories = data.unlockedCategories || [];
      const activeCategory = data.activeCategory || 'LIVE VIRTUAL';
      console.log('fetchCategories response', unlockedCategories, activeCategory);

      setUnlockedCategories(unlockedCategories);
      setActiveCategory(activeCategory);

      // Show modal if no categories are unlocked
      if (!unlockedCategories || unlockedCategories.length === 0) {
        setShowCategoriesModal(true);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      // Set defaults on error
      setUnlockedCategories([]);
      setActiveCategory('LIVE VIRTUAL');
      setShowCategoriesModal(true);
    }
  };

  const handleCategoryUnlocked = (data) => {
    // merge incoming list with existing state to defend against any
    // response anomalies or partial results. this also ensures the UI
    // always retains previously unlocked categories even if the server
    // accidentally returns only the newest one.
    if (data && data.unlockedCategories) {
      console.log('handleCategoryUnlocked received', data.unlockedCategories, data.activeCategory);
      setUnlockedCategories(prev => {
        const existingNames = new Set(prev.map(c => c.name));
        const merged = [...prev];
        data.unlockedCategories.forEach(cat => {
          if (!existingNames.has(cat.name)) {
            merged.push(cat);
          }
        });
        return merged;
      });
      // always switch to whatever the backend says is active (after
      // our recent change it will now be the newly purchased category)
      if (data.activeCategory) {
        setActiveCategory(data.activeCategory);
      }
      // optionally close the modal if this was the first unlock or if
      // teacher requested an explicit transition. for now we continue to
      // leave it open unless it was automatically shown because there
      // were no categories; in that case, the first unlock should close
      // it so the user actually sees the new dashboard state.
      if (showCategoriesModal && unlockedCategories.length === 0) {
        setShowCategoriesModal(false);
      }
    }
  };

  const handleCategorySwitch = async (categoryName) => {
    // optimistic update: update UI immediately for better UX
    setActiveCategory(categoryName);
    setIsCategoryDropdownOpen(false);

    try {
      const res = await axios.post('/user/switch-category', { categoryName });
      console.log('Category switch response:', res.data);
      if (res.data && res.data.activeCategory) {
        // only update if server returned a different category than what we set optimistically
        if (res.data.activeCategory !== categoryName) {
          setActiveCategory(res.data.activeCategory);
        }
        // re-run checkLicense silently (no loader) passing the new active category to verify it
        await checkLicense(false, res.data.activeCategory);
      }
    } catch (err) {
      console.error('Error switching category:', err);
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
    { name: 'Dashboard', icon: <LayoutDashboard size={22} />, categories: ['LIVE VIRTUAL', 'OFFLINE', 'ON-CAMPUS', 'HOME TUITION'] },
    { name: 'Categories', icon: <Tag size={22} />, categories: ['LIVE VIRTUAL', 'OFFLINE', 'ON-CAMPUS', 'HOME TUITION'] },

    { name: 'Upload Course', icon: <Upload size={22} />, categories: ['LIVE VIRTUAL', 'OFFLINE', 'ON-CAMPUS', 'HOME TUITION'] },
    { name: 'My Courses', icon: <Video size={22} />, categories: ['LIVE VIRTUAL'] },
    { name: 'Live Classes', icon: <Radio size={22} />, categories: ['LIVE VIRTUAL', 'ON-CAMPUS'] },

    { name: 'Students', icon: <Users size={22} />, categories: ['LIVE VIRTUAL', 'OFFLINE', 'ON-CAMPUS', 'HOME TUITION'] },
    { name: 'Attendance', icon: <CheckCircle size={22} />, categories: ['LIVE VIRTUAL', 'ON-CAMPUS', 'HOME TUITION'] },
    { name: 'Assignments', icon: <FileText size={22} />, categories: ['OFFLINE', 'LIVE VIRTUAL'] },
    { name: 'Quiz', icon: <HelpCircle size={22} />, categories: ['LIVE VIRTUAL'] },
    { name: 'Messages', icon: <MessageSquare size={22} />, categories: ['LIVE VIRTUAL', 'OFFLINE', 'ON-CAMPUS', 'HOME TUITION'] },
    { name: 'Earnings', icon: <TrendingUp size={22} />, categories: ['LIVE VIRTUAL'] },
    { name: 'Reviews', icon: <Star size={22} />, categories: ['LIVE VIRTUAL'] },
  ];

  const getFilteredMenuItems = () => {
    // filter menu items based on the currently active category
    // only show items that are relevant to the selected category
    return menuItems.filter(item => item.categories.includes(activeCategory));
  };

  const renderContent = () => {
    switch (activeMenu) {
      case 'Dashboard':
        return <Dashboard activeCategory={activeCategory} />;

      case 'Upload Course':
        return <UploadCourse user={user} activeCategory={activeCategory} />;
      case 'My Courses':
        return <VideoLibrary user={user} activeCategory={activeCategory} />;
      case 'Live Classes':
        return <LiveClasses activeCategory={activeCategory} />;

      case 'Students':
        return <Students user={user} activeCategory={activeCategory} />;
      case 'Attendance':
        return <Attendance user={user} activeCategory={activeCategory} />;
      case 'Assignments':
        return <Assignments user={user} activeCategory={activeCategory} />;
      
      case 'Quiz':
        return <Quiz />;
      case 'Earnings':
        return <Earnings user={user} />;
      case 'Reviews':
        return <Reviews user={user} />;

      case 'Messages':
        return <div className="p-6"><h1 className="text-3xl font-bold">Messages</h1><p>Coming Soon</p></div>;

      case 'Profile':
        return (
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
                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-2xl">TA</div>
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
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-[#f8f9fb] overflow-hidden font-sans">
      {/* loader overlay - manipulated via loaderRef, not affecting component state */}
      <div ref={loaderRef} className="fixed inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50" style={{ display: 'none' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>

      {/* Categories Selection Modal */}
      <CategoriesSelectionModal
        isOpen={showCategoriesModal}
        onClose={() => { setShowCategoriesModal(false); }}
        onCategoryUnlocked={handleCategoryUnlocked}
        unlockedCategories={unlockedCategories}
      />

      {!user ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-800 mb-4">Please login first</div>
            <button
              onClick={() => navigate('/login')}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700"
            >
              Go to Login
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* --- SIDEBAR --- */}
          <aside className={`h-full bg-[#1c1d1f] transition-all duration-300 ease-in-out ${isSidebarExpanded ? 'w-72' : 'w-20'} flex flex-col z-50 shadow-xl overflow-hidden relative`}>
            <div className="p-6 flex items-center justify-center overflow-hidden h-20">
              <DashboardLogo isExpanded={isSidebarExpanded} role="teacher" />
            </div>

            {/* SIDEBAR TOGGLE BUTTON - CENTER RIGHT, blended with sidebar */}
            <button
              onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
              className="absolute right-0 top-1/2 transform -translate-y-1/2 w-8 h-8 flex items-center justify-center text-white bg-[#1c1d1f] hover:bg-[#232425] rounded-full transition-colors duration-300 z-50 border-l border-gray-700"
            >
              {isSidebarExpanded ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </button>

            <nav className="flex-1 px-3 mt-4 space-y-2 overflow-y-auto overflow-x-hidden custom-scrollbar">
              {getFilteredMenuItems().map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    if (item.name === 'Categories') {
                      setShowCategoriesModal(prev => !prev);
                    } else {
                      setActiveMenu(item.name);
                    }
                    setIsDropdownOpen(false);
                  }}
                  className={`flex items-center w-full p-3 rounded-lg transition-all overflow-hidden ${activeMenu === item.name ? 'bg-purple-600 text-white shadow-lg' : 'text-white hover:bg-[#3e4143]'
                    }`}
                >
                  <div className="min-w-8 flex justify-center">{item.icon}</div>
                  <span className={`ml-4 font-medium transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0'} whitespace-nowrap`}>{item.name}</span>
                </button>
              ))}
            </nav>
            <button
              onClick={logout}
              className="m-3 p-3 flex items-center text-red-400 hover:text-red-400 hover:bg-[#2d2f31] rounded-lg transition-all border-t border-gray-700 pt-5 overflow-hidden"
            >
              <div className="min-w-8 flex justify-center">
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
                <h1 className="font-bold text-gray-800 text-xl uppercase tracking-widest">TEACHER DASHBOARD</h1>
                <p className="text-sm text-gray-500 uppercase tracking-wide">{activeMenu}</p>
              </div>

              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-full border border-red-200">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-red-600 font-semibold text-sm">
                    License expires in:
                    <CountdownTimer
                      expiry={unlockedCategories.find(c => c.name === activeCategory)?.licenseExpiry}
                      onExpire={() => {
                        const activeCatData = unlockedCategories.find(c => c.name === activeCategory);
                        const isActiveExpired = activeCatData && new Date(activeCatData.licenseExpiry).getTime() <= Date.now();
                        if (isActiveExpired) {
                          setShowRenewalModal(true);
                        }
                      }}
                    />
                  </span>
                </div>
                {/* Category Dropdown */}
                {unlockedCategories && unlockedCategories.length > 0 && (
                  <div className="relative" ref={categoryDropdownRef}>
                    <button
                      onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                      className="flex items-center space-x-2 bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-full border border-purple-300 font-semibold text-sm transition-colors"
                    >
                      <span>{activeCategory}</span>
                      <ChevronDown size={16} className={`transition-transform ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isCategoryDropdownOpen && (
                      <div className="absolute right-0 top-12 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200">
                        {unlockedCategories.map((cat) => {
                          const isExpired = new Date(cat.licenseExpiry).getTime() <= Date.now();
                          return (
                            <button
                              key={cat.name}
                              disabled={isExpired}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isExpired) {
                                  handleCategorySwitch(cat.name);
                                }
                              }}
                              className={`px-4 py-3 flex justify-between items-center text-sm font-semibold transition-colors border-b border-gray-50 last:border-b-0 ${isExpired
                                ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-400'
                                : activeCategory === cat.name
                                  ? 'bg-purple-50 text-purple-700'
                                  : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                              <span>{cat.name}</span>
                              <span className="text-xs text-red-500 px-2 py-1 bg-red-50 rounded-full ml-4">
                                <CountdownTimer expiry={cat.licenseExpiry} />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-gray-800">{user?.name || user?.email}</p>
                </div>
                <div className="relative" ref={dropdownRef}>
                  <div
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-10 h-10 rounded-full bg-[#1c1d1f] flex items-center justify-center text-white text-xs font-bold border-2 border-purple-500 shadow-sm cursor-pointer hover:scale-105 transition-transform overflow-hidden"
                  >
                    {profilePicture ? <img src={`http://localhost:5000/uploads/profiles/${profilePicture}`} className="w-full h-full object-cover" alt="Profile" /> : 'TA'}
                  </div>

                  {/* Y-AXIS VERTICAL DROPDOWN */}
                  {isDropdownOpen && (
                    <div className="absolute right-0 top-12 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200">
                      <button
                        onClick={(e) => { e.stopPropagation(); setActiveMenu('Profile'); setIsDropdownOpen(false); }}
                        className="flex items-center px-4 py-3 hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors border-b border-gray-50"
                      >
                        <User size={16} className="mr-3 text-purple-600" /> My Profile
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); logout(); }}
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
                {showRenewalModal ? (
                  <LicenseRenewalModal
                    isOpen={showRenewalModal}
                    onClose={() => { /* hidden anyway */ }}
                    userId={user?.id}
                    activeCategory={activeCategory}
                    unlockedCategories={unlockedCategories}
                    isInline={true}
                  />
                ) : (
                  renderContent()
                )}
              </div>
            </section>
          </main>
        </>
      )}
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

export default TeacherDashboard;