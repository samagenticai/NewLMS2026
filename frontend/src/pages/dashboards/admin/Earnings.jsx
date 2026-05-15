import React from 'react';

const Earnings = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Earnings Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm font-medium">Total Revenue</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">$50,000</p>
          <p className="text-green-600 text-sm mt-2">+15% from last month</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm font-medium">Admin Earnings</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">$15,000</p>
          <p className="text-blue-600 text-sm mt-2">30% of total</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm font-medium">Teacher Earnings</p>
          <p className="text-3xl font-bold text-green-600 mt-2">$35,000</p>
          <p className="text-green-600 text-sm mt-2">70% of total</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Earnings by Course</h3>
        <div className="space-y-4">
          {['Web Development', 'Digital Marketing', 'Graphic Design'].map((course, i) => (
            <div key={i} className="flex justify-between items-center py-3 border-b">
              <span className="text-gray-900">{course}</span>
              <span className="text-lg font-bold text-green-600">${(i + 1) * 5000}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Earnings;