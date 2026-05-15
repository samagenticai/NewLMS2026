import React, { useEffect, useRef, useState } from 'react';
import { ZoomMtg } from '@zoom/meetingsdk';

const ZoomMeetingJoin = ({ meetingNumber, sdkKey, signature, userName = 'Guest', userEmail = 'guest@example.com', onLeave, isHost = false }) => {
  const containerRef = useRef(null);
  const [status, setStatus] = useState('initializing');

  useEffect(() => {
    initializeAndJoin();

    return () => {
      // Cleanup on unmount
      try {
        ZoomMtg.leaveMeeting();
      } catch (error) {
        console.log('Error leaving meeting:', error);
      }
    };
  }, [meetingNumber, signature, sdkKey]);

  const initializeAndJoin = async () => {
    try {
      // Set up Zoom SDK
      ZoomMtg.setZoomJSLib('https://source.zoom.us/2.9.5/lib', '/av');
      
      // Preload WASM
      await new Promise(resolve => {
        ZoomMtg.preLoadWasm();
        resolve();
      });

      setStatus('ready');

      // Initialize Zoom SDK
      ZoomMtg.init({
        leaveUrl: window.location.href,
        isSupportAV: true,
        success() {
          // Join the meeting
          ZoomMtg.join({
            signature: signature,
            sdkKey: sdkKey,
            meetingNumber: meetingNumber,
            userName: userName,
            userEmail: userEmail,
            passCode: '',
            success() {
              setStatus('joined');
              console.log('Successfully joined Zoom meeting');
            },
            error(error) {
              setStatus('error');
              console.error('Error joining meeting:', error);
              alert(`Failed to join meeting: ${error.message || 'Unknown error'}`);
              if (onLeave) onLeave();
            }
          });
        },
        error(error) {
          setStatus('error');
          console.error('Error initializing Zoom:', error);
          alert(`Failed to initialize: ${error.message || 'Unknown error'}`);
          if (onLeave) onLeave();
        }
      });
    } catch (error) {
      setStatus('error');
      console.error('Error setting up Zoom:', error);
      alert('Failed to set up Zoom SDK');
      if (onLeave) onLeave();
    }
  };

  return (
    <div className="fixed inset-0 bg-black" ref={containerRef}>
      <div id="zmmtg-root" className="w-full h-full"></div>
      
      {/* Loading indicator */}
      {status === 'initializing' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75 z-50">
          <div className="text-white text-center">
            <div className="text-2xl mb-4">Connecting to Zoom...</div>
            <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-white rounded-full"></div>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75 z-50">
          <div className="bg-red-600 text-white p-6 rounded-lg text-center">
            <div className="text-xl mb-4">Error Joining Meeting</div>
            <button
              onClick={() => window.history.back()}
              className="bg-white text-red-600 px-6 py-2 rounded font-semibold hover:bg-gray-100"
            >
              Go Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ZoomMeetingJoin;
