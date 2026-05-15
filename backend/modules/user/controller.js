const User = require("./model");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/profiles/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

exports.uploadProfilePicture = upload.single('profilePicture');

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.status(200).json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { firstName, lastName, fatherName, dob, cnic, country, nationality, city, phone, bio } = req.body;
        const profilePicture = req.file ? req.file.filename : undefined;

        console.log('Update profile data:', { firstName, lastName, fatherName, dob, cnic, country, nationality, city, phone, bio, profilePicture });

        const updateData = {
            firstName, lastName, fatherName, cnic, country, nationality, city, phone, bio
        };

        if (dob) {
            updateData.dob = new Date(dob);
        }

        if (profilePicture) {
            updateData.profilePicture = profilePicture;
        }

        const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true }).select('-password');
        console.log('Updated user:', user);
        res.status(200).json(user);
    } catch (err) {
        console.error('Error updating profile:', err);
        res.status(500).json({ message: err.message });
    }
};

exports.approveTeacher = async (req, res) => {
    try {
        const { teacherId } = req.params;
        const teacher = await User.findByIdAndUpdate(teacherId, { isApproved: true }, { new: true });

        // Send approval email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: teacher.email,
            subject: 'Teacher Account Approved',
            text: 'Your teacher account has been approved. You can now login.'
        };
        // Assuming transporter is defined, but since it's in auth, perhaps move or define here
        // For now, skip email or define transporter
        // transporter.sendMail(mailOptions);

        res.status(200).json({ message: "Teacher approved" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getTeachers = async (req, res) => {
    try {
        const teachers = await User.find({ role: 'teacher' }).select('-password');
        res.status(200).json(teachers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getStudents = async (req, res) => {
    try {
        const students = await User.find({ role: 'student' }).select('-password');
        res.status(200).json(students);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.unlockCategory = async (req, res) => {
    try {
        const { categoryName } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }

        // Ensure the array exists (older docs may not have it).
        if (!Array.isArray(user.unlockedCategories)) {
            user.unlockedCategories = [];
        }

        // Add the category only if not already present, otherwise renew.
        const existingCategoryIndex = user.unlockedCategories.findIndex(c => c.name === categoryName);
        if (existingCategoryIndex === -1) {
            user.unlockedCategories.push({ 
                name: categoryName, 
                unlockedAt: new Date(), 
                cost: 2,
                licenseExpiry: new Date(Date.now() + 30 * 60 * 1000) 
            });
        } else {
            user.unlockedCategories[existingCategoryIndex].licenseExpiry = new Date(Date.now() + 30 * 60 * 1000);
            user.unlockedCategories[existingCategoryIndex].unlockedAt = new Date();
        }

        // Always set the active category to the one just paid for.
        user.activeCategory = categoryName;

        // Deduplicate arrays in case of legacy bugs or race conditions
        const uniqueCat = [];
        const seenNames = new Set();
        for (const cat of user.unlockedCategories) {
            if (!seenNames.has(cat.name)) {
                seenNames.add(cat.name);
                uniqueCat.push(cat);
            }
        }
        user.unlockedCategories = uniqueCat;

        await user.save();

        res.status(200).json({ 
            message: 'Category unlocked successfully', 
            unlockedCategories: user.unlockedCategories,
            activeCategory: user.activeCategory
        });
    } catch (err) {
        console.error('Unlock category error:', err);
        res.status(500).json({ message: err.message });
    }
};

exports.getUnlockedCategories = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('unlockedCategories activeCategory');
        
        const uniqueCat = [];
        if (user && user.unlockedCategories) {
            const seenNames = new Set();
            for (const cat of user.unlockedCategories) {
                if (!seenNames.has(cat.name)) {
                    seenNames.add(cat.name);
                    uniqueCat.push(cat);
                }
            }
        }

        res.status(200).json({
            unlockedCategories: uniqueCat,
            activeCategory: user?.activeCategory || 'LIVE VIRTUAL'
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.switchCategory = async (req, res) => {
    try {
        const { categoryName } = req.body;
        const user = await User.findById(req.user._id);

        // Check if category is unlocked
        const isCategoryUnlocked = user.unlockedCategories.some(cat => cat.name === categoryName);
        if (!isCategoryUnlocked) {
            return res.status(400).json({ message: 'Category not unlocked' });
        }

        user.activeCategory = categoryName;
        await user.save();

        res.status(200).json({ 
            message: 'Category switched successfully',
            activeCategory: user.activeCategory
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.unlockCategories = async (req, res) => {
    try {
        const { categories } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (!Array.isArray(categories) || categories.length === 0) {
            return res.status(400).json({ error: 'Categories array is required' });
        }

        if (!Array.isArray(user.unlockedCategories)) {
            user.unlockedCategories = [];
        }

        let newActiveCategory = user.activeCategory;

        categories.forEach(categoryName => {
            const existingCategoryIndex = user.unlockedCategories.findIndex(c => c.name === categoryName);
            if (existingCategoryIndex === -1) {
                user.unlockedCategories.push({
                    name: categoryName,
                    unlockedAt: new Date(),
                    cost: 2,
                    licenseExpiry: new Date(Date.now() + 30 * 60 * 1000)
                });
            } else {
                user.unlockedCategories[existingCategoryIndex].licenseExpiry = new Date(Date.now() + 30 * 60 * 1000);
                user.unlockedCategories[existingCategoryIndex].unlockedAt = new Date();
            }
            newActiveCategory = categoryName; // set last one as active
        });

        user.activeCategory = newActiveCategory;

        // Deduplicate arrays in case of legacy bugs or race conditions
        const uniqueCat = [];
        const seenNames = new Set();
        for (const cat of user.unlockedCategories) {
            if (!seenNames.has(cat.name)) {
                seenNames.add(cat.name);
                uniqueCat.push(cat);
            }
        }
        user.unlockedCategories = uniqueCat;

        await user.save();

        res.json({
            message: 'Categories unlocked successfully',
            unlockedCategories: user.unlockedCategories,
            activeCategory: user.activeCategory
        });
    } catch (err) {
        console.error('Error unlocking categories:', err);
        res.status(500).json({ error: err.message });
    }
};