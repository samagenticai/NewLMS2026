const express = require('express');
const router = express.Router();
const zoomService = require('../../services/zoomService');
const { auth, teacherAuth } = require('../../middleware/auth');

/**
 * Test Zoom Credentials
 * Public endpoint to verify Zoom setup is correct
 */
router.get('/test-credentials', async (req, res) => {
  try {
    console.log('🧪 Testing Zoom credentials...');
    
    // Check environment variables
    const clientId = process.env.ZOOM_CLIENT_ID;
    const clientSecret = process.env.ZOOM_CLIENT_SECRET;
    const accountId = process.env.ZOOM_ACCOUNT_ID;

    if (!clientId || !clientSecret || !accountId) {
      return res.status(400).json({
        success: false,
        error: 'Missing Zoom credentials in .env',
        details: {
          hasClientId: !!clientId,
          hasClientSecret: !!clientSecret,
          hasAccountId: !!accountId
        }
      });
    }

    // Try to get access token
    const token = await zoomService.getAccessToken();
    
    res.status(200).json({
      success: true,
      message: 'Zoom credentials are valid! ✅',
      data: {
        clientId: clientId.substring(0, 5) + '...',
        accountId: accountId.substring(0, 5) + '...',
        tokenReceived: !!token
      }
    });
  } catch (error) {
    console.error('❌ Zoom credentials test failed:', error.message);
    res.status(400).json({
      success: false,
      error: error.message,
      hint: 'Check your Zoom credentials in .env file'
    });
  }
});

/**
 * Create Zoom Meeting
 * Used by teachers to generate Zoom meeting links
 */
router.post('/create-meeting', auth, teacherAuth, async (req, res) => {
  try {
    const { topic, startTime, duration, description } = req.body;

    if (!topic || !startTime) {
      return res.status(400).json({
        success: false,
        error: 'Topic and Start Time are required'
      });
    }

    const meetingData = {
      topic,
      startTime,
      duration: duration || 60,
      description: description || ''
    };

    const meeting = await zoomService.createMeeting(meetingData);

    res.status(201).json({
      success: true,
      data: meeting
    });
  } catch (error) {
    console.error('Zoom meeting creation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Generate SDK JWT Token
 * Used by students/teachers to join meetings via SDK
 */
router.post('/get-sdk-token', auth, async (req, res) => {
  try {
    const { meetingNumber, role } = req.body;

    if (!meetingNumber || role === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Meeting number and role are required'
      });
    }

    // role: 0 = attendee (student), 1 = host (teacher)
    const validRole = role === 1 ? 1 : 0;
    const token = zoomService.generateSDKJWT(meetingNumber, validRole);

    res.status(200).json({
      success: true,
      token,
      sdkKey: process.env.ZOOM_CLIENT_ID
    });
  } catch (error) {
    console.error('SDK token generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get Meeting Details
 */
router.get('/meeting/:meetingId', auth, async (req, res) => {
  try {
    const { meetingId } = req.params;
    const details = await zoomService.getMeetingDetails(meetingId);

    res.status(200).json({
      success: true,
      data: details
    });
  } catch (error) {
    console.error('Get meeting details error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DEBUG: Check student's enrollments and live classes
 */
router.get('/debug/student-classes', auth, async (req, res) => {
  try {
    const Enrollment = require('../enrollment/model');
    const LiveClass = require('../liveClass/model');
    
    const studentId = req.user._id;
    
    // Get enrollments
    const enrollments = await Enrollment.find({ student: studentId })
      .populate('course', '_id title teacher')
      .populate('student', 'name email');
    
    console.log('\n🔍 DEBUG: Student Enrollments');
    console.log('─'.repeat(50));
    console.log(`Student ID: ${studentId}`);
    console.log(`Enrollments found: ${enrollments.length}`);
    enrollments.forEach(e => {
      console.log(`  - Course: ${e.course?.title || 'Unknown'} (${e.course?._id})`);
    });
    
    const courseIds = enrollments.map(e => e.course?._id).filter(Boolean);
    
    // Get live classes for enrolled courses
    const enrolledLiveClasses = await LiveClass.find({ course: { $in: courseIds } })
      .populate('course', 'title')
      .populate('teacher', 'name');
    
    console.log(`\nLive Classes for enrolled courses: ${enrolledLiveClasses.length}`);
    enrolledLiveClasses.forEach(lc => {
      console.log(`  - ${lc.title} | Course: ${lc.course?.title} | Teacher: ${lc.teacher?.name}`);
    });

    // Also get ALL live classes to show the difference (security demo)
    const allLiveClasses = await LiveClass.find()
      .populate('course', 'title')
      .populate('teacher', 'name');
    
    console.log(`\nTotal live classes in system: ${allLiveClasses.length}`);
    console.log(`Classes visible to this student: ${enrolledLiveClasses.length}`);
    console.log(`Classes NOT visible (not enrolled): ${allLiveClasses.length - enrolledLiveClasses.length}\n`);
    
    res.status(200).json({
      success: true,
      data: {
        studentId,
        enrollmentCount: enrollments.length,
        enrollments,
        visibleLiveClassCount: enrolledLiveClasses.length,
        visibleLiveClasses: enrolledLiveClasses,
        hiddenLiveClassCount: allLiveClasses.length - enrolledLiveClasses.length,
        allLiveClassesInSystem: allLiveClasses.length,
        securityInfo: {
          message: "Only classes from enrolled courses are visible",
          enrolledCourseIds: courseIds,
          visibleVsTotal: `${enrolledLiveClasses.length}/${allLiveClasses.length}`
        }
      }
    });
  } catch (error) {
    console.error('Debug error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * SECURITY TEST: Try to access a live class the student is NOT enrolled in
 */
router.get('/debug/test-access/:liveClassId', auth, async (req, res) => {
  try {
    const { liveClassId } = req.params;
    const studentId = req.user._id;
    const Enrollment = require('../enrollment/model');
    const LiveClass = require('../liveClass/model');

    const liveClass = await LiveClass.findById(liveClassId).populate('course', 'title _id');
    
    if (!liveClass) {
      return res.status(404).json({
        success: false,
        error: "Live class not found"
      });
    }

    // Check if student is enrolled
    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: liveClass.course._id
    });

    res.status(200).json({
      success: true,
      data: {
        liveClassTitle: liveClass.title,
        courseName: liveClass.course.title,
        courseId: liveClass.course._id,
        studentId,
        isEnrolled: !!enrollment,
        canAccess: !!enrollment ? "✅ YES - Student is enrolled" : "❌ NO - Student NOT enrolled",
        enrollment: enrollment || null
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;