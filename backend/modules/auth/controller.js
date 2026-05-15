const User = require("./model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.register = async (req, res) => {
    try {
        const { name, email, password, role, country } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'student',
            country: country || '',
            isApproved: role === 'student' || role === 'admin' ? true : false
        });

        await newUser.save();

        // Send approval email for teachers
        if (role === 'teacher') {
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Teacher Registration Pending Approval',
                text: 'Your teacher registration is pending admin approval.'
            };
            transporter.sendMail(mailOptions);
        }

        res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // Teachers after payment are auto-approved, so no need to check approval here
        // Only check if it's an old teacher registration that's not approved
        if (user.role === 'teacher' && !user.isApproved) {
            return res.status(403).json({ message: "Account pending approval. Please wait for admin approval." });
        }

        // Ensure unlockedCategories is always defined for teachers.
        if (user.role === 'teacher') {
            if (!Array.isArray(user.unlockedCategories) || user.unlockedCategories.length === 0) {
                user.unlockedCategories = [{ name: 'LIVE VIRTUAL', unlockedAt: new Date(), cost: 0, licenseExpiry: new Date(Date.now() + 30 * 60 * 1000) }];
            }
            if (!user.activeCategory) {
                user.activeCategory = user.unlockedCategories[0].name;
            }
        }

        // Save any updates made above
        await user.save();

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });

        // Set token in httpOnly cookie
        res.cookie('token', token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000, // 24 hours
            secure: false, // set to true in production with HTTPS
            sameSite: 'lax'
        });

        // include unlocked categories for teachers so UI can render
        // the dropdown immediately without a separate request
        const userPayload = {
            id: user._id,
            name: user.name,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            isApproved: user.isApproved
        };
        if (user.role === 'teacher') {
            userPayload.unlockedCategories = user.unlockedCategories;
            userPayload.activeCategory = user.activeCategory;
        }

        res.status(200).json({
            message: "Login successful",
            user: userPayload
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.logout = async (req, res) => {
    res.clearCookie('token');
    res.status(200).json({ message: "Logged out successfully" });
};

exports.me = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user.role === 'teacher') {
            if (!Array.isArray(user.unlockedCategories) || user.unlockedCategories.length === 0) {
                user.unlockedCategories = [{ name: 'LIVE VIRTUAL', unlockedAt: new Date(), cost: 0, licenseExpiry: new Date(Date.now() + 30 * 60 * 1000) }];
            }
            if (!user.activeCategory) {
                user.activeCategory = user.unlockedCategories[0].name;
            }
            await user.save();
        }

        const safeUser = user.toObject();
        delete safeUser.password;
        res.status(200).json(safeUser);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.checkEmail = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const existingUser = await User.findOne({ email });

        res.status(200).json({
            exists: !!existingUser,
            message: existingUser ? "Email already registered" : "Email is available"
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};