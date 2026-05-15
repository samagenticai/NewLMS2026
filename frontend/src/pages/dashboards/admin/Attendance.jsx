import React, { useState } from 'react';

const Attendance = () => {
  const [attendanceData] = useState([
    { id: 1, studentName: 'John Doe', courseName: 'Web Dev', status: 'Present' },
    { id: 2, studentName: 'Jane Smith', courseName: 'Web Dev', status: 'Absent' },
    { id: 3, studentName: 'Mike Johnson', courseName: 'Design', status: 'Present' }
  ]);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Attendance Records</h2>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Student Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Course</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
            </tr>
          </thead>
          <tbody>
            {attendanceData.map(record => (
              <tr key={record.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">{record.studentName}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{record.courseName}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    record.status === 'Present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {record.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">Feb 19, 2026</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Attendance;