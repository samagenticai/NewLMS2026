import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = ({ user, activeCategory }) => {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalEarnings: 0,
    totalLiveClasses: 0
  });

  useEffect(() => {
    fetchStats();
  }, [activeCategory]);

  const fetchStats = async () => {
    try {
      const [coursesRes, liveRes, earningsRes] = await Promise.all([
        axios.get(`/course/my-courses?category=${activeCategory}`),
        axios.get(`/live-class/teacher?category=${activeCategory}`),
        axios.get('/payment/teacher')
      ]);

      // Calculate total students from courses
      const totalStudents = coursesRes.data.reduce((sum, course) => sum + (course.totalStudents || 0), 0);

      setStats({
        totalCourses: coursesRes.data.length || 0,
        totalStudents: totalStudents,
        totalEarnings: earningsRes.data?.summary?.totalEarnings || 0,
        totalLiveClasses: liveRes.data.length || 0
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
      // Set defaults on error
      setStats({
        totalCourses: 0,
        totalStudents: 0,
        totalEarnings: 0,
        totalLiveClasses: 0
      });
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Courses */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Courses</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalCourses}</p>
            </div>
            <div className="bg-blue-100 rounded-full p-3">
              <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Students */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Students</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalStudents}</p>
            </div>
            <div className="bg-green-100 rounded-full p-3">
              <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.5 1.5H5.75A2.25 2.25 0 003.5 3.75v12.5A2.25 2.25 0 005.75 18.5h8.5a2.25 2.25 0 002.25-2.25V6.5m-11-4v3m5.5-3v4.5m4-4.5v6" strokeWidth="1.5" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Earnings */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Earnings</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">${stats.totalEarnings.toFixed(2)}</p>
            </div>
            <div className="bg-yellow-100 rounded-full p-3">
              <svg className="w-8 h-8 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8.16 5.314l4.897-1.596A1 1 0 0115 4.3v5.763a6 6 0 11-9 5.753v-5.75a1 1 0 011.043-1.008z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Live Classes */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium">Live Classes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalLiveClasses}</p>
            </div>
            <div className="bg-purple-100 rounded-full p-3">
              <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M15 8a3 3 0 11-6 0 3 3 0 016 0z" />
                <path fillRule="evenodd" d="M0 8a8 8 0 1116 0A8 8 0 010 8zm16 6a8 8 0 01-16 0 8 8 0 0116 0z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Earnings Chart Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Earnings Overview</h3>
        <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
          <p className="text-gray-500">Chart.js integration for earnings visualization</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Enrollments</h3>
          <div className="space-y-4">
            <p className="text-gray-500 text-sm">No recent enrollments</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Pending Reviews</h3>
          <div className="space-y-4">
            <p className="text-gray-500 text-sm">No pending reviews</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
