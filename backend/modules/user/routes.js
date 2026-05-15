const express = require("express");
const router = express.Router();
const {
    getProfile,
    updateProfile,
    approveTeacher,
    getAllUsers,
    getTeachers,
    getStudents,
    uploadProfilePicture,
    unlockCategory,
    unlockCategories,
    getUnlockedCategories,
    switchCategory
} = require("./controller");
const { auth, adminAuth } = require("../../middleware/auth");

router.get("/profile", auth, getProfile);
router.put("/profile", auth, uploadProfilePicture, updateProfile);
router.put("/approve-teacher/:teacherId", auth, adminAuth, approveTeacher);
router.get("/all", auth, adminAuth, getAllUsers);
router.get("/teachers", auth, adminAuth, getTeachers);
router.get("/students", auth, adminAuth, getStudents);
router.post("/unlock-category", auth, unlockCategory);
router.post("/unlock-categories", auth, unlockCategories);
router.get("/categories", auth, getUnlockedCategories);
router.post("/switch-category", auth, switchCategory);

module.exports = router;