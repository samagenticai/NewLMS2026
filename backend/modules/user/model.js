const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['student', 'teacher', 'admin'],
        default: 'student'
    },
    isApproved: {
        type: Boolean,
        default: false
    },
    registrationFeePaid: {
        type: Boolean,
        default: false
    },
    agreedToTerms: {
        type: Boolean,
        default: false
    },
    walletBalance: {
        type: Number,
        default: 0
    },
    violationsCount: {
        type: Number,
        default: 0
    },
    profilePicture: {
        type: String,
        default: ''
    },
    firstName: {
        type: String,
        default: ''
    },
    lastName: {
        type: String,
        default: ''
    },
    fatherName: {
        type: String,
        default: ''
    },
    dob: {
        type: Date
    },
    cnic: {
        type: String,
        default: ''
    },
    country: {
        type: String,
        default: ''
    },
    nationality: {
        type: String,
        default: ''
    },
    city: {
        type: String,
        default: ''
    },
    phone: {
        type: String,
        default: ''
    },
    bio: {
        type: String,
        default: ''
    },
    expertise: {
        type: String,
        default: ''
    },
    kycDocument: {
        type: String,
        default: ''
    },
    earnings: {
        type: Number,
        default: 0
    },
    withdrawalRequests: [{
        amount: {
            type: Number,
            required: true
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        },
        requestedAt: {
            type: Date,
            default: Date.now
        },
        processedAt: {
            type: Date
        }
    }],
    unlockedCategories: [{
        name: {
            type: String,
            enum: ['LIVE VIRTUAL', 'OFFLINE', 'ON-CAMPUS', 'HOME TUITION'],
            required: true
        },
        unlockedAt: {
            type: Date,
            default: Date.now
        },
        cost: {
            type: Number,
            default: 2
        }
    }],
    activeCategory: {
        type: String,
        enum: ['LIVE VIRTUAL', 'OFFLINE', 'ON-CAMPUS', 'HOME TUITION'],
        default: 'LIVE VIRTUAL'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.models.User || mongoose.model("User", userSchema, "users");