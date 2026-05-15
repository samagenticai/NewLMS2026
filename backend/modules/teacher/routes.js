const express = require("express");
const router = express.Router();
const { auth, teacherAuth } = require("../../middleware/auth");

// Video routes
const videoController = require("../video/controller");
router.post("/videos", auth, teacherAuth, videoController.uploadVideo, videoController.createVideo);
router.get("/videos/teacher", auth, teacherAuth, videoController.getTeacherVideos);
router.get("/videos/course/:courseId", videoController.getCourseVideos);
router.put("/videos/:id", auth, teacherAuth, videoController.updateVideo);
router.delete("/videos/:id", auth, teacherAuth, videoController.deleteVideo);

// Course routes (teacher specific)
const courseController = require("../course/controller");
router.get("/courses/teacher/my-courses", auth, teacherAuth, courseController.getCoursesByTeacher);

// Live class routes
const liveClassController = require("../liveClass/controller");
router.post("/live-classes", auth, teacherAuth, liveClassController.createLiveClass);
router.get("/live-classes/teacher", auth, teacherAuth, liveClassController.getTeacherLiveClasses);
router.get("/live-classes/course/:courseId", liveClassController.getCourseLiveClasses);
router.get("/live-classes/teacher/count", auth, teacherAuth, liveClassController.getLiveClassCount);
router.put("/live-classes/:id", auth, teacherAuth, liveClassController.updateLiveClass);
router.delete("/live-classes/:id", auth, teacherAuth, liveClassController.deleteLiveClass);

module.exports = router;