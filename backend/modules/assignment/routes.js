const express = require("express");
const router = express.Router();
const {
    createAssignment,
    getAssignmentsByCourse,
    submitAssignment,
    gradeAssignment
} = require("./controller");
const { auth, teacherAuth } = require("../../middleware/auth");

router.post("/", auth, teacherAuth, createAssignment);
router.get("/course/:courseId", auth, getAssignmentsByCourse);
router.post("/submit", auth, submitAssignment);
router.post("/grade", auth, teacherAuth, gradeAssignment);

module.exports = router;
