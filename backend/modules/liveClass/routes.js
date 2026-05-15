const express = require("express");
const router = express.Router();
const {
    createLiveClass,
    getLiveClassesByCourse,
    getMyLiveClasses,
    updateLiveClass,
    deleteLiveClass,
    getAllLiveClasses,
    getStudentLiveClasses,
    joinLiveClass
} = require("./controller");
const { auth, adminAuth, teacherAuth } = require("../../middleware/auth");

router.post("/", auth, teacherAuth, createLiveClass);
router.get("/course/:courseId", auth, getLiveClassesByCourse);
router.get("/teacher", auth, teacherAuth, getMyLiveClasses);
router.get("/my", auth, teacherAuth, getMyLiveClasses);
router.get("/student/available", auth, getStudentLiveClasses);
router.post("/:liveClassId/join", auth, joinLiveClass);
router.get("/", auth, adminAuth, getAllLiveClasses);
router.put("/:id", auth, teacherAuth, updateLiveClass);
router.delete("/:id", auth, teacherAuth, deleteLiveClass);

module.exports = router;