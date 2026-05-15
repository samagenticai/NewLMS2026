const jwt = require('jsonwebtoken');
const User = require('../modules/user/model');

const auth = async (req, res, next) => {
    try {
        // Strictly enforce token via HttpOnly cookie for professional security
        let token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

const adminAuth = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    next();
};

const teacherAuth = (req, res, next) => {
    if (req.user.role !== 'teacher') {
        return res.status(403).json({ message: 'Access denied. Teacher only.' });
    }
    if (!req.user.isApproved) {
        return res.status(403).json({ message: 'Access denied. Account pending approval.' });
    }
    if (!req.user.unlockedCategories || req.user.unlockedCategories.length === 0) {
        return res.status(403).json({ message: 'No unlocked categories. Please purchase a category license.' });
    }
    const activeCategory = req.user.unlockedCategories.find(c => c.name === req.user.activeCategory);
    if (!activeCategory) {
         return res.status(403).json({ message: 'Active category not found. Contact support.' });
    }
    if (activeCategory.licenseExpiry && new Date(activeCategory.licenseExpiry) <= new Date()) {
        return res.status(403).json({ message: 'License expired for this category. Please renew your license.' });
    }
    next();
};

const studentAuth = (req, res, next) => {
    if (req.user.role !== 'student') {
        return res.status(403).json({ message: 'Access denied. Student only.' });
    }
    next();
};

module.exports = { auth, adminAuth, teacherAuth, studentAuth };