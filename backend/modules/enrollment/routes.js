const express = require("express");
const router = express.Router();
const {
    enrollInCourse,
    enrollAfterPayment,
    getMyEnrollments,
    getEnrollmentsByCourse,
    updateProgress,
    generateCertificate,
    getStudentsByTeacher,
    getStudentsByTeacherAndCategory,
    getStudentCourses,
    blockStudent,
    unblockStudent,
    removeStudent,
    getStudentsWithProgress
} = require("./controller");
const { auth, teacherAuth } = require("../../middleware/auth");

router.post("/", auth, enrollInCourse);
router.post("/enroll-after-payment", auth, enrollAfterPayment);
router.get("/my", auth, getMyEnrollments);
router.get("/student-courses", auth, getStudentCourses);
router.get("/teacher-students", auth, teacherAuth, getStudentsByTeacher);
router.get("/teacher-students-category", auth, teacherAuth, getStudentsByTeacherAndCategory);
router.get("/teacher-students-progress", auth, teacherAuth, getStudentsWithProgress);
router.get("/course/:courseId", auth, teacherAuth, getEnrollmentsByCourse);
router.put("/progress/:courseId", auth, updateProgress);
router.post("/certificate/:courseId", auth, generateCertificate);

// Student management endpoints (teacher actions)
router.put("/block/:enrollmentId", auth, teacherAuth, blockStudent);
router.put("/unblock/:enrollmentId", auth, teacherAuth, unblockStudent);
router.delete("/remove/:enrollmentId", auth, teacherAuth, removeStudent);

module.exports = router;