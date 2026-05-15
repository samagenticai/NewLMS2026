import React, { useState } from 'react';

const Transactions = () => {
  const [transactions] = useState([
    { id: 1, student: 'John', teacher: 'Jane', course: 'Web Dev', amount: 100, teacherShare: 70, adminShare: 30, date: '2026-02-19' },
    { id: 2, student: 'Mike', teacher: 'John', course: 'Design', amount: 80, teacherShare: 56, adminShare: 24, date: '2026-02-18' }
  ]);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Transactions</h2>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-900">Student</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-900">Teacher</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-900">Course</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-900">Amount</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-900">Teacher Share</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-900">Admin Share</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-900">Date</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(trans => (
              <tr key={trans.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-900">{trans.student}</td>
                <td className="px-4 py-3 text-gray-600">{trans.teacher}</td>
                <td className="px-4 py-3 text-gray-600">{trans.course}</td>
                <td className="px-4 py-3 text-gray-900 font-bold">${trans.amount}</td>
                <td className="px-4 py-3 text-green-600 font-bold">${trans.teacherShare}</td>
                <td className="px-4 py-3 text-blue-600 font-bold">${trans.adminShare}</td>
                <td className="px-4 py-3 text-gray-600">{trans.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transactions;