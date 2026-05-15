import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState({
    monthlyRevenue: [5000, 8000, 7500, 9000, 11000, 13000],
    courseSales: [120, 180, 95, 150, 200],
    newStudents: [50, 65, 45, 78, 92, 110],
    teacherEarnings: [2000, 3500, 2800, 4000, 5000, 6000]
  });

  useEffect(() => {
    // In a real app, fetch analytics data from backend
    // fetchAnalyticsData();
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Analytics</h2>

      {/* Monthly Revenue */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Monthly Revenue</h3>
        <div className="h-64 bg-gradient-to-br from-blue-50 to-blue-100 rounded flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-2">Chart.js Integration</p>
            <div className="flex justify-around items-end h-40 px-4" style={{ width: '100%' }}>
              {analyticsData.monthlyRevenue.map((value, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div 
                    className="bg-blue-600 rounded-t transition-all hover:bg-blue-700"
                    style={{ width: '30px', height: `${(value / 13000) * 150}px` }}
                  ></div>
                  <p className="text-xs mt-2 text-gray-600">Month {idx + 1}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600">Total Revenue</p>
            <p className="text-2xl font-bold text-blue-600">$53,500</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Average Monthly</p>
            <p className="text-2xl font-bold text-blue-600">$8,916</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Growth</p>
            <p className="text-2xl font-bold text-green-600">+160%</p>
          </div>
        </div>
      </div>

      {/* Course Sales */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Top Courses by Sales</h3>
        <div className="space-y-4">
          {[
            { name: 'Web Development', sales: 200, percentage: 40 },
            { name: 'Digital Marketing', sales: 150, percentage: 30 },
            { name: 'Graphic Design', sales: 100, percentage: 20 },
            { name: 'Data Science', sales: 50, percentage: 10 }
          ].map((course, idx) => (
            <div key={idx} className="flex items-center">
              <div className="flex-1">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{course.name}</span>
                  <span className="text-sm font-bold text-gray-600">{course.sales} sales</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${course.percentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* New Students Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">New Students Trend</h3>
          <div className="h-48 bg-gradient-to-br from-purple-50 to-purple-100 rounded flex items-center justify-center">
            <div className="flex justify-around items-end h-32 px-4" style={{ width: '100%' }}>
              {analyticsData.newStudents.map((value, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div 
                    className="bg-purple-600 rounded-t transition-all hover:bg-purple-700"
                    style={{ width: '25px', height: `${(value / 110) * 120}px` }}
                  ></div>
                  <p className="text-xs mt-2 text-gray-600">W{idx + 1}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Teacher Earnings</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Teacher 1</span>
              <span className="text-lg font-bold text-green-600">$6,000</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Teacher 2</span>
              <span className="text-lg font-bold text-green-600">$5,000</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Teacher 3</span>
              <span className="text-lg font-bold text-green-600">$4,000</span>
            </div>
            <div className="flex justify-between items-center border-t pt-4">
              <span className="font-bold text-gray-900">Total Teacher Earnings</span>
              <span className="text-xl font-bold text-green-600">$15,000</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
