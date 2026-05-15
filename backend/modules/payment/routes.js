const express = require("express");
const router = express.Router();
const {
    getAllPayments,
    getPaymentsByTeacher,
    getTotalEarnings,
    createCheckoutSession,
    registerTeacherWithPayment,
    createRenewalCheckoutSession,
    renewTeacherLicense,
    createCategoryCheckoutSession,
    createUnlockAllCheckoutSession,
    createCourseCheckoutSession,
    processCoursePayment
} = require("./controller");
const { auth, adminAuth, teacherAuth } = require("../../middleware/auth");

router.post("/create-checkout-session", createCheckoutSession);
router.post("/register-with-payment", registerTeacherWithPayment);
router.post("/create-renewal-checkout-session", auth, createRenewalCheckoutSession);
router.post("/renew-license", auth, renewTeacherLicense);
router.post("/create-category-checkout-session", auth, createCategoryCheckoutSession);
router.post("/create-unlock-all-checkout-session", auth, createUnlockAllCheckoutSession);
router.get("/", auth, adminAuth, getAllPayments);
router.get("/teacher", auth, teacherAuth, getPaymentsByTeacher);
router.get("/earnings", auth, adminAuth, getTotalEarnings);

// Course Enrollment
router.post("/create-course-session", auth, createCourseCheckoutSession);
router.post("/process-course-payment", auth, processCoursePayment);

module.exports = router;