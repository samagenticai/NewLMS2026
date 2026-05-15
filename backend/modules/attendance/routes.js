const express = require("express");
const router = express.Router();
const {
    markAttendance,
    getAttendanceByCourse,
    getMyAttendance
} = require("./controller");
const { auth, teacherAuth } = require("../../middleware/auth");

router.post("/", auth, teacherAuth, markAttendance);
router.get("/course/:courseId", auth, teacherAuth, getAttendanceByCourse);
router.get("/course/:courseId/:date", auth, teacherAuth, getAttendanceByCourse);
router.get("/my", auth, getMyAttendance);

module.exports = router;