const express = require('express');
const router = express.Router();
const reviewController = require('./controller');
const { auth } = require('../../middleware/auth');

// Create a review
router.post('/', auth, reviewController.createReview);

// Get reviews by teacher
router.get('/teacher/:teacherId', auth, reviewController.getReviewsByTeacher);

// Get reviews by current student
router.get('/student', auth, reviewController.getReviewsByStudent);

// Get enrolled courses for review dropdown
router.get('/enrolled-courses', auth, reviewController.getEnrolledCoursesForReview);

// Update a review
router.put('/:reviewId', auth, reviewController.updateReview);

module.exports = router;
