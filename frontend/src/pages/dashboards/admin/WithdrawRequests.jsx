import React, { useState } from 'react';

const WithdrawRequests = () => {
  const [requests, setRequests] = useState([
    { id: 1, teacher: 'John Teacher', amount: 5000, date: '2026-02-19', status: 'Pending' },
    { id: 2, teacher: 'Jane Educator', amount: 3000, date: '2026-02-18', status: 'Approved' }
  ]);

  const approveRequest = (id) => {
    setRequests(requests.map(r => r.id === id ? { ...r, status: 'Approved' } : r));
    alert('Request approved!');
  };

  const rejectRequest = (id) => {
    setRequests(requests.filter(r => r.id !== id));
    alert('Request rejected!');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Withdraw Requests</h2>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Teacher</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(req => (
              <tr key={req.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">{req.teacher}</td>
                <td className="px-6 py-4 text-sm text-gray-600">${req.amount}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{req.date}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    req.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {req.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm space-x-2">
                  {req.status === 'Pending' && (
                    <>
                      <button onClick={() => approveRequest(req.id)} className="bg-green-600 text-white py-1 px-3 rounded text-xs hover:bg-green-700">Approve</button>
                      <button onClick={() => rejectRequest(req.id)} className="bg-red-600 text-white py-1 px-3 rounded text-xs hover:bg-red-700">Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WithdrawRequests;