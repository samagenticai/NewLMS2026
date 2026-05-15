import React, { useState } from 'react';

const Messages = () => {
  const [messages] = useState([
    { id: 1, sender: 'John (Student)', message: 'Course issue?', date: '2026-02-19' },
    { id: 2, sender: 'Jane (Teacher)', message: 'Need support', date: '2026-02-18' }
  ]);
  const [reply, setReply] = useState('');

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900">Messages & Support</h2>

      <div className="bg-white rounded-lg shadow">
        <div className="border-b p-4">
          <h3 className="font-bold text-gray-900">Messages ({messages.length})</h3>
        </div>
        <div className="divide-y">
          {messages.map(msg => (
            <div key={msg.id} className="p-4 hover:bg-gray-50">
              <div className="flex justify-between mb-2">
                <span className="font-bold text-gray-900">{msg.sender}</span>
                <span className="text-sm text-gray-500">{msg.date}</span>
              </div>
              <p className="text-gray-700 mb-3">{msg.message}</p>
              <button className="text-blue-600 text-sm hover:underline">Reply</button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-bold text-gray-900 mb-4">Send Message</h3>
        <textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Type your reply..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
          rows="4"
        />
        <button className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700">Send</button>
      </div>
    </div>
  );
};

export default Messages;