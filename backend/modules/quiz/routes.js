const express = require("express");
const router = express.Router();
const {
    createQuiz,
    getQuizzesByCourse,
    getQuizById,
    updateQuiz,
    deleteQuiz,
    getQuizResults,
    getQuizzesForStudent,
    getQuizForAttempt,
    submitQuiz,
    getStudentAttempts
} = require("./controller");
const { auth, teacherAuth } = require("../../middleware/auth");

// Teacher routes
router.post("/", auth, teacherAuth, createQuiz);
router.get("/course/:courseId", auth, teacherAuth, getQuizzesByCourse);
router.get("/:id", auth, teacherAuth, getQuizById);
router.put("/:id", auth, teacherAuth, updateQuiz);
router.delete("/:id", auth, teacherAuth, deleteQuiz);
router.get("/results/:quizId", auth, teacherAuth, getQuizResults);

// Student routes
router.get("/student/quizzes", auth, getQuizzesForStudent);
router.get("/student/attempt/:quizId", auth, getQuizForAttempt);
router.post("/student/submit", auth, submitQuiz);
router.get("/student/attempts", auth, getStudentAttempts);

module.exports = router;