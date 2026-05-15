import React, { useState } from 'react';

const Certificates = () => {
  const [certificates, setCertificates] = useState([
    { id: 1, student: 'John Doe', course: 'Web Development', issuedDate: '2026-02-19' },
    { id: 2, student: 'Jane Smith', course: 'Digital Marketing', issuedDate: '2026-02-18' }
  ]);

  const deleteCertificate = (id) => {
    if (window.confirm('Delete this certificate?')) {
      setCertificates(certificates.filter(c => c.id !== id));
      alert('Certificate deleted!');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Certificates</h2>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Student</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Course</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Issued Date</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {certificates.map(cert => (
              <tr key={cert.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">{cert.student}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{cert.course}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{cert.issuedDate}</td>
                <td className="px-6 py-4 text-sm space-x-2">
                  <button className="bg-blue-600 text-white py-1 px-3 rounded text-xs hover:bg-blue-700">View</button>
                  <button onClick={() => deleteCertificate(cert.id)} className="bg-red-600 text-white py-1 px-3 rounded text-xs hover:bg-red-700">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Certificates;