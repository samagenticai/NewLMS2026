import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalEarnings: 0,
    pendingTeachers: 0,
    pendingWithdraws: 0,
    liveClasses: 0,
    totalTransactions: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, coursesRes] = await Promise.all([
        axios.get('/user/all'),
        axios.get('/course')
      ]);

      const users = usersRes.data;
      const students = users.filter(u => u.role === 'student').length;
      const teachers = users.filter(u => u.role === 'teacher').length;
      const pendingTeachers = users.filter(u => u.role === 'teacher' && !u.isApproved).length;
      const totalCourses = coursesRes.data.length;

      setStats({
        totalStudents: students,
        totalTeachers: teachers,
        totalCourses: totalCourses,
        totalEarnings: 50000,
        pendingTeachers: pendingTeachers,
        pendingWithdraws: 3,
        liveClasses: 5,
        totalTransactions: 250
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const StatCard = ({ title, value, icon, color }) => (
    <div className="bg-white rounded-lg shadow p-4 hover:shadow-lg transition">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-xs font-medium">{title}</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`${color} rounded-full p-3 text-white text-lg`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 px-6">
      <h2 className="text-xl font-bold text-gray-900">Dashboard Overview</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students" value={stats.totalStudents} icon="👨‍🎓" color="bg-blue-600" />
        <StatCard title="Total Teachers" value={stats.totalTeachers} icon="👨‍🏫" color="bg-purple-600" />
        <StatCard title="Total Courses" value={stats.totalCourses} icon="📚" color="bg-green-600" />
        <StatCard title="Total Earnings" value={`$${stats.totalEarnings}`} icon="💰" color="bg-yellow-600" />
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Pending Approvals" value={stats.pendingTeachers} icon="⏳" color="bg-orange-600" />
        <StatCard title="Withdraw Requests" value={stats.pendingWithdraws} icon="🏦" color="bg-red-600" />
        <StatCard title="Live Classes" value={stats.liveClasses} icon="🔴" color="bg-pink-600" />
        <StatCard title="Transactions" value={stats.totalTransactions} icon="💳" color="bg-indigo-600" />
      </div>

      {/* Charts and Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-sm font-bold text-gray-900 mb-2.5">Recent Activities</h3>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between py-1.5 border-b">
              <span className="text-gray-700">New Student Registration</span>
              <span className="text-xs text-gray-500">5 mins ago</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b">
              <span className="text-gray-700">Course Approved</span>
              <span className="text-xs text-gray-500">1 hour ago</span>
            </div>
             <div className="flex items-center justify-between py-1.5 border-b">
              <span className="text-gray-700">Teacher Approved</span>
              <span className="text-xs text-gray-500">3 hours ago</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-gray-700">Payment Received</span>
              <span className="text-xs text-gray-500">5 hours ago</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-sm font-bold text-gray-900 mb-2.5">Top Courses</h3>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between py-1.5 border-b">
              <span className="text-gray-700">Web Development</span>
              <span className="text-xs font-bold text-green-600">250 students</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b">
              <span className="text-gray-700">Digital Marketing</span>
              <span className="text-xs font-bold text-green-600">180 students</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b">
              <span className="text-gray-700">Graphic Design</span>
              <span className="text-xs font-bold text-green-600">150 students</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-gray-700">Data Science</span>
              <span className="text-xs font-bold text-green-600">120 students</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
