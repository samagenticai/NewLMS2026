import React, { useState, useContext } from 'react';
import AuthContext from '../../../context/AuthContext';

const AdminProfile = () => {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState({
    name: user?.name || 'Admin',
    email: user?.email || 'admin@lms.com',
    password: '',
    newPassword: ''
  });

  const handleChange = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  const saveProfile = () => {
    if (!profile.name || !profile.email) {
      alert('Please fill all fields!');
      return;
    }
    alert('Profile updated successfully!');
  };

  const changePassword = () => {
    if (!profile.password || !profile.newPassword) {
      alert('Please enter both passwords!');
      return;
    }
    alert('Password changed successfully!');
    setProfile({ ...profile, password: '', newPassword: '' });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Admin Profile</h2>

      <div className="bg-white rounded-lg shadow p-8 max-w-2xl">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={saveProfile}
            className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 font-medium"
          >
            Save Profile
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-8 max-w-2xl">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Change Password</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
            <input
              type="password"
              value={profile.password}
              onChange={(e) => handleChange('password', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
            <input
              type="password"
              value={profile.newPassword}
              onChange={(e) => handleChange('newPassword', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={changePassword}
            className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 font-medium"
          >
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;