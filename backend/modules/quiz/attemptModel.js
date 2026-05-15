const mongoose = require("mongoose");

const quizAttemptSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    answers: [{
        questionIndex: Number,
        selectedAnswer: Number // index of selected option
    }],
    score: {
        type: Number, // percentage
        required: true
    },
    totalQuestions: {
        type: Number,
        required: true
    },
    correctAnswers: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pass', 'fail'],
        required: true
    },
    attemptNumber: {
        type: Number,
        default: 1
    },
    timeTaken: {
        type: Number, // in minutes, optional
        default: null
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("QuizAttempt", quizAttemptSchema, "quizAttempts");