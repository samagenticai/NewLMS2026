const express = require("express");
const router = express.Router();
const { auth, teacherAuth } = require("../../middleware/auth");
const { uploadVideo, createVideo, getTeacherVideos, getCourseVideos, updateVideo, deleteVideo } = require("./controller");

router.post("/", auth, teacherAuth, uploadVideo, createVideo);
router.get("/teacher", auth, teacherAuth, getTeacherVideos);
router.get("/course/:courseId", getCourseVideos);
router.put("/:id", auth, teacherAuth, updateVideo);
router.delete("/:id", auth, teacherAuth, deleteVideo);

module.exports = router;