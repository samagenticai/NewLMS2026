import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import { 
  LayoutDashboard, BarChart3, Users, UserCheck, BookOpen, Tag, Radio, 
  CheckCircle, CreditCard, DollarSign, Star, Award, MessageSquare, 
  FileText, Settings, User, LogOut, Bell, Search, Save, Camera,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import DashboardLogo from '../../components/DashboardLogo';

// Import all admin dashboard pages
import Dashboard from './admin/Dashboard';
import Analytics from './admin/Analytics';
import TeachersManagement from './admin/TeachersManagement';
import StudentsManagement from './admin/StudentsManagement';
import CoursesManagement from './admin/CoursesManagement';
import Categories from './admin/Categories';
import LiveClasses from './admin/LiveClasses';
import Attendance from './admin/Attendance';
import WithdrawRequests from './admin/WithdrawRequests';
import Transactions from './admin/Transactions';
import Earnings from './admin/Earnings';
import Reviews from './admin/Reviews';
import Certificates from './admin/Certificates';
import Messages from './admin/Messages';
import Reports from './admin/Reports';
import SettingsComponent from './admin/Settings';
import AdminProfile from './admin/AdminProfile';

const AdminDashboard = () => {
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

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    console.log('Sending profile data:', profileData);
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
      console.error('Error updating profile:', err);
      alert('Error updating profile');
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={22} /> },
    { name: 'Analytics', icon: <BarChart3 size={22} /> },
    { name: 'Teachers Management', icon: <Users size={22} /> },
    { name: 'Students Management', icon: <UserCheck size={22} /> },
    { name: 'Courses Management', icon: <BookOpen size={22} /> },
    { name: 'Categories', icon: <Tag size={22} /> },
    { name: 'Live Classes', icon: <Radio size={22} /> },
    { name: 'Attendance', icon: <CheckCircle size={22} /> },
    { name: 'Withdraw Requests', icon: <CreditCard size={22} /> },
    { name: 'Transactions', icon: <DollarSign size={22} /> },
    { name: 'Earnings', icon: <DollarSign size={22} /> },
    { name: 'Reviews', icon: <Star size={22} /> },
    { name: 'Certificates', icon: <Award size={22} /> },
    { name: 'Messages', icon: <MessageSquare size={22} /> },
    { name: 'Reports', icon: <FileText size={22} /> },
    { name: 'Settings', icon: <Settings size={22} /> },
  ];

  const renderContent = () => {
    switch (activeMenu) {
      case 'Dashboard':
        return <Dashboard />;
      case 'Analytics':
        return <Analytics />;
      case 'Teachers Management':
        return <TeachersManagement />;
      case 'Students Management':
        return <StudentsManagement />;
      case 'Courses Management':
        return <CoursesManagement />;
      case 'Categories':
        return <Categories />;
      case 'Live Classes':
        return <LiveClasses />;
      case 'Attendance':
        return <Attendance />;
      case 'Withdraw Requests':
        return <WithdrawRequests />;
      case 'Transactions':
        return <Transactions />;
      case 'Earnings':
        return <Earnings />;
      case 'Reviews':
        return <Reviews />;
      case 'Certificates':
        return <Certificates />;
      case 'Messages':
        return <Messages />;
      case 'Reports':
        return <Reports />;
      case 'Settings':
        return <SettingsComponent />;
      case 'Admin Profile':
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
                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-2xl">AA</div>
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
      
      {/* --- SIDEBAR --- */}
      <aside className={`h-full bg-[#1c1d1f] transition-all duration-300 ease-in-out ${isSidebarExpanded ? 'w-72' : 'w-20'} flex flex-col z-50 shadow-xl overflow-hidden relative`}>
        <div className="p-6 flex items-center justify-center overflow-hidden h-20">
          <DashboardLogo isExpanded={isSidebarExpanded} role="admin" />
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
                  className={`flex items-center w-full p-3 rounded-lg transition-all overflow-hidden ${
                    activeMenu === item.name ? 'bg-purple-600 text-white shadow-lg' : 'text-white hover:bg-[#3e4143]'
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
            <h1 className="font-bold text-gray-800 text-xl uppercase tracking-widest">ADMIN DASHBOARD</h1>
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
                {profilePicture ? <img src={`http://localhost:5000/uploads/profiles/${profilePicture}`} className="w-full h-full object-cover" alt="Profile" /> : 'AA'}
              </div>

              {/* Y-AXIS VERTICAL DROPDOWN */}
              {isDropdownOpen && (
                <div className="absolute right-0 top-12 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200">
                  <button 
                    onClick={() => { setActiveMenu('Admin Profile'); setIsDropdownOpen(false); }}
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
              {renderContent()}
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

export default AdminDashboard;