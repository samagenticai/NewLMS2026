const Review = require('./model');
const Enrollment = require('../enrollment/model');
const Course = require('../course/model');

// Create a new review - only if student is enrolled
exports.createReview = async (req, res) => {
    try {
        const { courseId, rating, reviewText } = req.body;
        const userId = req.user._id;

        console.log('Creating review - userId:', userId, 'courseId:', courseId, 'rating:', rating);

        // Validate input
        if (!courseId) {
            return res.status(400).json({ error: 'Course ID is required' });
        }
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        // Check enrollment
        const enrollment = await Enrollment.findOne({ student: userId, course: courseId });
        console.log('Enrollment check:', enrollment ? 'found' : 'not found');
        if (!enrollment) {
            return res.status(403).json({ error: 'You must be enrolled in this course to review it' });
        }

        // Check for existing review
        const existingReview = await Review.findOne({ userId, courseId });
        if (existingReview) {
            return res.status(400).json({ error: 'You have already reviewed this course' });
        }

        // Get course and teacher
        const course = await Course.findById(courseId);
        console.log('Course found:', course ? course.title : 'not found', 'Teacher:', course?.teacher);
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }
        
        if (!course.teacher) {
            return res.status(400).json({ error: 'Course teacher not assigned' });
        }

        const review = new Review({
            userId,
            courseId,
            teacherId: course.teacher,
            rating: parseInt(rating),
            reviewText: reviewText || ''
        });

        await review.save();
        console.log('Review saved successfully');
        res.status(201).json({ message: 'Review submitted successfully', review });
    } catch (error) {
        console.error('Error creating review:', error);
        if (error.code === 11000) {
            return res.status(400).json({ error: 'You have already reviewed this course' });
        }
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

// Get reviews by teacher
exports.getReviewsByTeacher = async (req, res) => {
    try {
        const { teacherId } = req.params;

        const reviews = await Review.find({ teacherId })
            .populate('userId', 'firstName lastName')
            .populate('courseId', 'title')
            .sort({ createdAt: -1 });

        res.json(reviews);
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Get reviews by current student
exports.getReviewsByStudent = async (req, res) => {
    try {
        const userId = req.user._id;

        const reviews = await Review.find({ userId })
            .populate('courseId', 'title')
            .sort({ createdAt: -1 });

        res.json(reviews);
    } catch (error) {
        console.error('Error fetching user reviews:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Get enrolled courses for student (to select in review form)
exports.getEnrolledCoursesForReview = async (req, res) => {
    try {
        const userId = req.user._id;

        const enrollments = await Enrollment.find({ student: userId })
            .populate('course', 'title teacher')
            .sort({ enrolledAt: -1 });

        // Get already reviewed course IDs
        const reviewedCourseIds = await Review.find({ userId }).distinct('courseId');

        const coursesForReview = enrollments.map(enrollment => ({
            _id: enrollment.course._id,
            title: enrollment.course.title,
            teacher: enrollment.course.teacher,
            alreadyReviewed: reviewedCourseIds.some(id => id.toString() === enrollment.course._id.toString())
        }));

        res.json(coursesForReview);
    } catch (error) {
        console.error('Error fetching courses for review:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Update a review
exports.updateReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { rating, reviewText } = req.body;
        const userId = req.user._id;

        const review = await Review.findOne({ _id: reviewId, userId });
        if (!review) {
            return res.status(404).json({ error: 'Review not found or unauthorized' });
        }

        review.rating = rating;
        review.reviewText = reviewText || '';
        await review.save();

        res.json({ message: 'Review updated successfully', review });
    } catch (error) {
        console.error('Error updating review:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
