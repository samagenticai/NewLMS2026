import React, { useState } from 'react';

const Reports = () => {
  const [reportType, setReportType] = useState('revenue');

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Reports</h2>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex gap-4 mb-6">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="revenue">Revenue Report</option>
            <option value="students">Students Report</option>
            <option value="teachers">Teachers Report</option>
            <option value="courses">Courses Report</option>
          </select>
          <button className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700">Generate PDF</button>
          <button className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700">Export Excel</button>
        </div>

        <div className="space-y-4">
          {reportType === 'revenue' && (
            <>
              <p className="text-gray-700 font-bold">Revenue Report - February 2026</p>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Metric</th>
                    <th className="text-left py-2">Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b"><td className="py-2">Total Revenue</td><td>$50,000</td></tr>
                  <tr className="border-b"><td className="py-2">Admin Share</td><td>$15,000</td></tr>
                  <tr className="border-b"><td className="py-2">Teacher Share</td><td>$35,000</td></tr>
                  <tr><td className="py-2">Transactions</td><td>250</td></tr>
                </tbody>
              </table>
            </>
          )}
          {reportType === 'students' && <p className="text-gray-700">Total Students: 500 | Active: 450 | Inactive: 50</p>}
          {reportType === 'teachers' && <p className="text-gray-700">Total Teachers: 50 | Approved: 45 | Pending: 5</p>}
          {reportType === 'courses' && <p className="text-gray-700">Total Courses: 120 | Approved: 100 | Pending: 20</p>}
        </div>
      </div>
    </div>
  );
};

export default Reports;