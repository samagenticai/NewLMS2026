import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LiveClasses = () => {
  const [liveClasses, setLiveClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveClasses();
  }, []);

  const fetchLiveClasses = async () => {
    try {
      const res = await axios.get('/live-class');
      setLiveClasses(res.data);
    } catch (err) {
      console.error('Error fetching live classes:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Live Classes</h2>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Title</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Teacher</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Course</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date & Time</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Zoom Link</th>
            </tr>
          </thead>
          <tbody>
            {liveClasses.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                  No live classes
                </td>
              </tr>
            ) : (
              liveClasses.map(liveClass => (
                <tr key={liveClass._id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{liveClass.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{liveClass.teacher?.name || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{liveClass.course?.title || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{new Date(liveClass.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm"><a href={liveClass.zoomLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Join</a></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LiveClasses;