const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    thumbnail: {
        type: String,
        default: ''
    },
    videoUrl: {
        type: String,
        default: ''
    },
    secondaryVideoUrl: {
        type: String,
        default: ''
    },
    // New fields for specific categories
    zoomLink: {
        type: String,
        default: ''
    },
    zoomPassword: {
        type: String,
        default: ''
    },
    youtubeLinks: [{ // For OFFLINE courses
        type: String
    }],
    campusAddress: { // For ON-CAMPUS courses
        type: String,
        default: ''
    },
    schedule: [{ // Timetable for ON-CAMPUS / HOME TUITION / LIVE VIRTUAL
        day: String,
        time: String,
        topic: String
    }],
    previewVideos: [{ // For the /courses list page (min 2 videos ideally)
        type: String
    }],
    isApproved: {
        type: Boolean,
        default: false
    },
    totalStudents: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        default: 0
    },
    reviews: [{
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        rating: Number,
        comment: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Course", courseSchema, "courses");