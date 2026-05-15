const express = require("express");
const router = express.Router();
const {
    createLecture,
    getLecturesByCourse,
    updateLecture,
    deleteLecture,
    uploadVideo
} = require("./controller");
const { auth, teacherAuth } = require("../../middleware/auth");

router.post("/", auth, teacherAuth, uploadVideo, createLecture);
router.get("/course/:courseId", auth, getLecturesByCourse);
router.put("/:id", auth, teacherAuth, uploadVideo, updateLecture);
router.delete("/:id", auth, teacherAuth, deleteLecture);

module.exports = router;