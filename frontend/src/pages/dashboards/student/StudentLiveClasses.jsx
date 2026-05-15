import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ZoomMeetingJoin from '../../../components/ZoomMeetingJoin';

const StudentLiveClasses = () => {
  const [liveClasses, setLiveClasses] = useState([]);
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState('all'); // 'all', 'upcoming', 'past'
  const [activeMeeting, setActiveMeeting] = useState(null);
  const [meetingJoinData, setMeetingJoinData] = useState(null);

  useEffect(() => {
    fetchLiveClasses();
  }, []);

  // Filter classes based on filter
  useEffect(() => {
    const now = new Date();
    let filtered = liveClasses;

    if (searchFilter === 'upcoming') {
      filtered = liveClasses.filter(c => new Date(c.scheduledAt) > now);
    } else if (searchFilter === 'past') {
      filtered = liveClasses.filter(c => new Date(c.scheduledAt) <= now);
    }

    filtered.sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
    setFilteredClasses(filtered);
  }, [liveClasses, searchFilter]);

  const fetchLiveClasses = async () => {
    try {
      setLoading(true);
      console.log('📺 Fetching live classes for student...');
      const res = await axios.get('/live-class/student/available');
      console.log('✅ Response received:', res.data);
      console.log(`   Total classes: ${res.data.length}`);
      if (res.data.length > 0) {
        res.data.forEach(lc => {
          console.log(`   - ${lc.title} (${lc.course?.title})`);
        });
      }
      setLiveClasses(res.data);
    } catch (err) {
      console.error('❌ Error fetching live classes:', err);
      console.error('   Status:', err.response?.status);
      console.error('   Message:', err.response?.data?.message || err.message);
      console.error('   Full error:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const joinClass = async (liveClass) => {
    try {
      // First, join the class (add to attendees)
      const joinRes = await axios.post(`/live-class/${liveClass._id}/join`);
      const { meetingId } = joinRes.data;

      // Get SDK JWT token
      const tokenRes = await axios.post('/zoom/get-sdk-token', {
        meetingNumber: meetingId,
        role: 0 // Student = attendee
      });

      const { token, sdkKey } = tokenRes.data;

      // Store meeting data to display Zoom component
      setMeetingJoinData({
        meetingNumber: meetingId,
        sdkKey,
        signature: token,
        userName: 'Student',
        isHost: false
      });
      setActiveMeeting(liveClass._id);
    } catch (error) {
      console.error('Error joining class:', error);
      alert(`Error joining class: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleLeaveMeeting = () => {
    setMeetingJoinData(null);
    setActiveMeeting(null);
    fetchLiveClasses(); // Refresh the list
  };

  const openZoomLink = (zoomLink) => {
    window.open(zoomLink, '_blank');
  };

  const isClassLive = (scheduledAt) => {
    const now = new Date();
    const classTime = new Date(scheduledAt);
    const endTime = new Date(classTime.getTime() + 60 * 60 * 1000); // Assuming 60 min default
    return now >= classTime && now <= endTime;
  };

  const getClassStatus = (scheduledAt) => {
    const now = new Date();
    const classTime = new Date(scheduledAt);

    if (now < classTime) {
      const timeUntil = classTime - now;
      const hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60));
      const minutesUntil = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));

      if (hoursUntil > 0) {
        return `Starts in ${hoursUntil}h ${minutesUntil}m`;
      } else if (minutesUntil > 0) {
        return `Starts in ${minutesUntil}m`;
      } else {
        return 'Starting soon';
      }
    } else if (isClassLive(scheduledAt)) {
      return '🔴 LIVE NOW';
    } else {
      return 'Completed';
    }
  };

  // If Zoom meeting is active, show the Zoom component
  if (meetingJoinData) {
    return (
      <ZoomMeetingJoin
        meetingNumber={meetingJoinData.meetingNumber}
        sdkKey={meetingJoinData.sdkKey}
        signature={meetingJoinData.signature}
        userName={meetingJoinData.userName}
        isHost={meetingJoinData.isHost}
        onLeave={handleLeaveMeeting}
      />
    );
  }

  // Debug logging
  console.log('🎓 StudentLiveClasses rendered');
  console.log(`   Loading: ${loading}`);
  console.log(`   Total classes: ${liveClasses.length}`);
  console.log(`   Filtered classes: ${filteredClasses.length}`);
  console.log(`   Filter: ${searchFilter}`);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Live Classes</h2>
        <p className="text-gray-600 mt-1">Join live classes with your instructors</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setSearchFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            searchFilter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All Classes
        </button>
        <button
          onClick={() => setSearchFilter('upcoming')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            searchFilter === 'upcoming'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Upcoming
        </button>
        <button
          onClick={() => setSearchFilter('past')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            searchFilter === 'past'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Past
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center py-8">
          <div className="text-gray-600">Loading live classes...</div>
        </div>
      )}

      {/* Classes Grid */}
      {!loading && filteredClasses.length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-12 text-center">
          <p className="text-gray-600 text-lg">No {searchFilter !== 'all' ? searchFilter : ''} live classes available</p>
          <p className="text-gray-400 mt-2">Check back later for scheduled classes</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClasses.map(liveClass => {
            const scheduledDate = new Date(liveClass.scheduledAt);
            const dateStr = scheduledDate.toLocaleDateString();
            const timeStr = scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const isLive = isClassLive(liveClass.scheduledAt);
            const status = getClassStatus(liveClass.scheduledAt);

            return (
              <div key={liveClass._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                {/* Header */}
                <div className={`p-4 ${isLive ? 'bg-red-50 border-b-2 border-red-500' : 'bg-blue-50 border-b-2 border-blue-500'}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">{liveClass.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{liveClass.course?.title}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded whitespace-nowrap ${
                      isLive ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {status}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-4">
                  {/* Instructor */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>👨‍🏫</span>
                    <span>{liveClass.teacher?.name || 'Instructor'}</span>
                  </div>

                  {/* Date & Time */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>📅</span>
                    <span>{dateStr} at {timeStr}</span>
                  </div>

                  {/* Duration */}
                  {liveClass.duration && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span>⏱️</span>
                      <span>{liveClass.duration} minutes</span>
                    </div>
                  )}

                  {/* Description */}
                  {liveClass.description && (
                    <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      {liveClass.description}
                    </div>
                  )}

                  {/* Meeting ID */}
                  {liveClass.meetingId && (
                    <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded font-mono">
                      Meeting ID: {liveClass.meetingId}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="px-4 pb-4 flex gap-2">
                  {isLive || new Date() > new Date(liveClass.scheduledAt) - 15 * 60 * 1000 ? (
                    <button
                      onClick={() => joinClass(liveClass)}
                      disabled={activeMeeting === liveClass._id}
                      className={`flex-1 py-2 px-4 rounded-lg font-medium transition text-white ${
                        isLive
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-blue-600 hover:bg-blue-700'
                      } disabled:bg-gray-400`}
                    >
                      {activeMeeting === liveClass._id ? 'Joining...' : (isLive ? '🔴 Join Now' : '📞 Join')}
                    </button>
                  ) : (
                    <button
                      disabled
                      className="flex-1 py-2 px-4 rounded-lg font-medium bg-gray-300 text-gray-600 cursor-not-allowed"
                    >
                      Not Available Yet
                    </button>
                  )}

                  {liveClass.zoomLink && (
                    <button
                      onClick={() => openZoomLink(liveClass.zoomLink)}
                      title="Open in browser"
                      className="py-2 px-3 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 transition"
                    >
                      🔗
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentLiveClasses;
