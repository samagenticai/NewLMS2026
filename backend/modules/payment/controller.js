const Payment = require("./model");
const User = require("../auth/model");
const bcrypt = require("bcryptjs");
const stripe = require('stripe')(process.env.STRIPE_SECRET);

exports.createCheckoutSession = async (req, res) => {
    try {
        const { name, email, password, category, country } = req.body;

        // Check if email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const successParams = new URLSearchParams({
            payment: 'success',
            name,
            email,
            password,
            role: 'teacher',
            country: country || ''
        });
        if (category) successParams.append('category', category);
        if (country) successParams.append('country', country);

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: 'Teacher Registration Fee',
                    },
                    unit_amount: 200, // $2.00
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `http://localhost:5173/register?${successParams.toString()}`,
            cancel_url: `http://localhost:5173/register`,
            metadata: {
                name,
                email,
                password,
                role: 'teacher',
                category: category || '',
                country: country || ''
            }
        });
        res.json({ url: session.url });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Register teacher with automatic approval after payment
exports.registerTeacherWithPayment = async (req, res) => {
    try {
        const { name, email, password, category, country } = req.body;
        console.log('registerTeacherWithPayment called with', { name, email, category });

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields required" });
        }

        // If no category provided, default to 'LIVE VIRTUAL'
        const finalCategory = category && category.trim() !== '' ? category : 'LIVE VIRTUAL';
        console.log('Using category:', finalCategory);

        let user = await User.findOne({ email });

        if (user) {
            // existing user branch
            console.log('registerTeacherWithPayment: existing user found', user._id.toString());
            if (user.role === 'teacher') {
                // teacher already present
                if (!user.isApproved) {
                    user.isApproved = true;
                    await user.save();
                }
                // Determine which category to unlock (default to finalCategory if frontend didn’t send one)
                const categoryToUnlock = (category && category.trim() !== '') ? category : finalCategory;

                if (!Array.isArray(user.unlockedCategories)) {
                    user.unlockedCategories = [];
                }

                if (!user.unlockedCategories.some(c => c.name === categoryToUnlock)) {
                    user.unlockedCategories.push({ name: categoryToUnlock, unlockedAt: new Date(), cost: 0, licenseExpiry: new Date(Date.now() + 30 * 60 * 1000) });
                    user.activeCategory = categoryToUnlock;
                    await user.save();
                } else {
                    // if they already have it, optionally renew the specific category
                    const catIndex = user.unlockedCategories.findIndex(c => c.name === categoryToUnlock);
                    if (catIndex !== -1) {
                        user.unlockedCategories[catIndex].licenseExpiry = new Date(Date.now() + 30 * 60 * 1000);
                        await user.save();
                    }
                }
                // treat as successful registration
                return res.status(200).json({
                    message: "Teacher already registered",
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        isApproved: user.isApproved,
                        unlockedCategories: user.unlockedCategories,
                        activeCategory: user.activeCategory
                    }
                });
            }
            // email belongs to non-teacher account, cannot register
            return res.status(400).json({ message: "Email already in use" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUserData = {
            name,
            email,
            password: hashedPassword,
            role: 'teacher',
            country: country || '',
            isApproved: true, // Auto-approve after payment
            unlockedCategories: [],
            activeCategory: 'LIVE VIRTUAL'
        };

        // Always unlock a category when registering. Use a sensible default
        // if the frontend did not send one (e.g. category param missing).
        newUserData.unlockedCategories.push({ name: finalCategory, unlockedAt: new Date(), cost: 0, licenseExpiry: new Date(Date.now() + 30 * 60 * 1000) });
        newUserData.activeCategory = finalCategory;

        console.log('New user data before save:', newUserData);
        try {
            const newUser = new User(newUserData);
            await newUser.save();

            // Reload from DB to ensure all fields (including defaults/arrays)
            // are populated exactly as stored.
            let savedUser = await User.findById(newUser._id);
            console.log('registerTeacherWithPayment saved user', savedUser._id.toString(), 'categories', savedUser.unlockedCategories);

            // Safety net: ensure unlockedCategories and activeCategory are persisted.
            if (!Array.isArray(savedUser.unlockedCategories) || savedUser.unlockedCategories.length === 0) {
                savedUser.unlockedCategories = [{ name: finalCategory, unlockedAt: new Date(), cost: 0, licenseExpiry: new Date(Date.now() + 30 * 60 * 1000) }];
                savedUser.activeCategory = finalCategory;
                await savedUser.save();
                console.log('registerTeacherWithPayment fixed missing categories, savedUser now:', savedUser.unlockedCategories);
            }

            res.status(201).json({
                message: "Teacher registered and approved successfully",
                user: {
                    id: savedUser._id,
                    name: savedUser.name,
                    email: savedUser.email,
                    role: savedUser.role,
                    isApproved: savedUser.isApproved,
                    unlockedCategories: savedUser.unlockedCategories,
                    activeCategory: savedUser.activeCategory
                }
            });
        } catch (err) {
            if (err.code === 11000) {
                // Duplicate email, treat as existing user
                let user = await User.findOne({ email });
                if (user && user.role === 'teacher') {
                    if (!user.isApproved) {
                        user.isApproved = true;
                        await user.save();
                    }
                    if (finalCategory) {
                        if (!Array.isArray(user.unlockedCategories)) {
                            user.unlockedCategories = [];
                        }
                        if (!user.unlockedCategories.some(c => c.name === finalCategory)) {
                            user.unlockedCategories.push({ name: finalCategory, unlockedAt: new Date(), cost: 0, licenseExpiry: new Date(Date.now() + 30 * 60 * 1000) });
                            user.activeCategory = finalCategory;
                            await user.save();
                        }
                    }

                    // Reload to ensure we return the latest data (including any schema defaults)
                    const updatedUser = await User.findById(user._id);
                    return res.status(200).json({
                        message: "Teacher already registered",
                        user: {
                            id: updatedUser._id,
                            name: updatedUser.name,
                            email: updatedUser.email,
                            role: updatedUser.role,
                            isApproved: updatedUser.isApproved,
                            unlockedCategories: updatedUser.unlockedCategories,
                            activeCategory: updatedUser.activeCategory
                        }
                    });
                }
            }
            console.error('registerTeacherWithPayment error:', err);
            res.status(500).json({ message: err.message });
        }
    } catch (err) {
        console.error('registerTeacherWithPayment error:', err);
        res.status(500).json({ message: err.message });
    }
};

exports.createRenewalCheckoutSession = async (req, res) => {
    try {
        const { userId, categoryName } = req.body;
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: `Teacher License Renewal - ${categoryName}`,
                    },
                    unit_amount: 200, // $2.00
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `http://localhost:5173/renewal-success?userId=${userId}&categoryName=${encodeURIComponent(categoryName)}`,
            cancel_url: `http://localhost:5173/teacher/dashboard`,
            metadata: {
                userId: userId.toString(),
                categoryName: categoryName,
                type: 'renewal'
            }
        });
        res.json({ url: session.url });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.renewTeacherLicense = async (req, res) => {
    try {
        const { userId, categoryName } = req.body;

        const user = await User.findById(userId);
        if (!user || user.role !== 'teacher') {
            return res.status(400).json({ message: "Invalid user" });
        }

        const catIndex = user.unlockedCategories.findIndex(c => c.name === categoryName);
        if (catIndex !== -1) {
            user.unlockedCategories[catIndex].licenseExpiry = new Date(Date.now() + 30 * 60 * 1000); // Extend by 30 minutes
            user.activeCategory = categoryName; // Automatically switch to the renewed category
            await user.save();
        } else {
            return res.status(400).json({ message: "Category not found in unlocked categories" });
        }

        res.status(200).json({ message: "License renewed successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createCategoryCheckoutSession = async (req, res) => {
    try {
        const { categoryName } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(400).json({ error: 'User not found' });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: `Unlock ${categoryName} Category`,
                    },
                    unit_amount: 200, // $2.00
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `http://localhost:5173/teacher/dashboard?category_unlock=success&categoryName=${encodeURIComponent(categoryName)}`,
            cancel_url: `http://localhost:5173/teacher/dashboard`,
            metadata: {
                userId: userId.toString(),
                categoryName,
                type: 'category_unlock'
            }
        });
        res.json({ url: session.url });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find().populate('student', 'name').populate('course', 'title');
        res.status(200).json(payments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getPaymentsByTeacher = async (req, res) => {
    try {
        const teacherId = req.user._id;
        const payments = await Payment.find({ teacher: teacherId, status: 'completed' })
            .populate('course', 'title price')
            .populate('student', 'name email')
            .sort({ createdAt: -1 });

        // Calculate summary statistics
        const totalEarnings = payments.reduce((sum, payment) => sum + (payment.teacherEarnings || 0), 0);
        const totalAmount = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);

        const now = new Date();
        const monthlyEarnings = payments
            .filter(payment => {
                const paymentDate = new Date(payment.createdAt);
                return paymentDate.getMonth() === now.getMonth() && paymentDate.getFullYear() === now.getFullYear();
            })
            .reduce((sum, payment) => sum + (payment.teacherEarnings || 0), 0);

        const perCourse = payments.reduce((acc, payment) => {
            const courseId = payment.course?._id?.toString() || 'unknown';
            if (!acc[courseId]) {
                acc[courseId] = {
                    courseId,
                    courseTitle: payment.course?.title || 'Unknown Course',
                    totalSales: 0,
                    totalEarnings: 0,
                    enrollments: 0
                };
            }
            acc[courseId].totalSales += payment.amount || 0;
            acc[courseId].totalEarnings += payment.teacherEarnings || 0;
            acc[courseId].enrollments += 1;
            return acc;
        }, {});

        const perStudent = payments.reduce((acc, payment) => {
            const studentId = payment.student?._id?.toString() || 'unknown';
            if (!acc[studentId]) {
                acc[studentId] = {
                    studentId,
                    studentName: payment.student?.name || 'Unknown Student',
                    studentEmail: payment.student?.email || '',
                    totalPaid: 0,
                    totalEarnings: 0,
                    payments: 0
                };
            }
            acc[studentId].totalPaid += payment.amount || 0;
            acc[studentId].totalEarnings += payment.teacherEarnings || 0;
            acc[studentId].payments += 1;
            return acc;
        }, {});

        const dateWise = payments.reduce((acc, payment) => {
            const key = new Date(payment.createdAt).toISOString().split('T')[0];
            if (!acc[key]) {
                acc[key] = { date: key, totalSales: 0, totalEarnings: 0, transactions: 0 };
            }
            acc[key].totalSales += payment.amount || 0;
            acc[key].totalEarnings += payment.teacherEarnings || 0;
            acc[key].transactions += 1;
            return acc;
        }, {});

        res.status(200).json({
            payments,
            summary: {
                totalEarnings,
                totalAmount,
                monthlyEarnings,
                transactionCount: payments.length
            },
            perCourse: Object.values(perCourse),
            perStudent: Object.values(perStudent),
            dateWise: Object.values(dateWise)
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getTotalEarnings = async (req, res) => {
    try {
        const totalEarnings = await Payment.aggregate([
            { $group: { _id: null, total: { $sum: "$adminEarnings" } } }
        ]);
        res.status(200).json({ totalEarnings: totalEarnings[0]?.total || 0 });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.processRenewalPayment = async (req, res) => {
    try {
        const { userId, categoryName } = req.body;
        const user = await User.findById(userId);
        if (!user || user.role !== 'teacher') {
            return res.status(400).json({ message: 'Invalid user' });
        }

        const catIndex = user.unlockedCategories.findIndex(c => c.name === categoryName);
        if (catIndex !== -1) {
            user.unlockedCategories[catIndex].licenseExpiry = new Date(Date.now() + 30 * 60 * 1000); // Extend by 30 minutes
            await user.save();
            res.status(200).json({ message: 'License renewed successfully', licenseExpiry: user.unlockedCategories[catIndex].licenseExpiry });
        } else {
            res.status(400).json({ message: 'Category not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createUnlockAllCheckoutSession = async (req, res) => {
    try {
        const { categories } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(400).json({ error: 'User not found' });
        }

        if (!Array.isArray(categories) || categories.length === 0) {
            return res.status(400).json({ error: 'No categories selected' });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: `Unlock Remaining Categories (${categories.length})`,
                    },
                    unit_amount: 200 * categories.length, // $2.00 per category
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `http://localhost:5173/teacher/dashboard?unlock_all=success&categories=${encodeURIComponent(categories.join(','))}`,
            cancel_url: `http://localhost:5173/teacher/dashboard`,
            metadata: {
                userId: userId.toString(),
                type: 'unlock_all'
            }
        });
        res.json({ url: session.url });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createCourseCheckoutSession = async (req, res) => {
    try {
        const { courseId } = req.body;
        const studentId = req.user._id;

        const Course = require("../course/model");
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        const Enrollment = require("../enrollment/model");
        const existingEnrollment = await Enrollment.findOne({ student: studentId, course: courseId });
        if (existingEnrollment) {
            return res.status(400).json({ error: 'Already enrolled in this course' });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            customer_email: req.user.email,
            line_items: [{
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: `Course Enrollment - ${course.title}`,
                        images: course.thumbnail && course.thumbnail.trim() !== '' ? [`http://localhost:5000/uploads/${course.thumbnail}`] : undefined,
                    },
                    unit_amount: Math.round(Number(course.price || 0) * 100), // Stripe expects cents
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `http://localhost:5173/course-payment-success?session_id={CHECKOUT_SESSION_ID}&courseId=${courseId}`,
            cancel_url: `http://localhost:5173/course/${courseId}`,
            metadata: {
                studentId: studentId.toString(),
                courseId: courseId.toString(),
                type: 'course_enrollment',
                price: (course.price || 0).toString()
            }
        });
        res.json({ url: session.url });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.processCoursePayment = async (req, res) => {
    try {
        const { session_id, courseId } = req.body;
        const studentId = req.user._id;

        // Verify session with Stripe
        const session = await stripe.checkout.sessions.retrieve(session_id);

        if (session.payment_status !== 'paid') {
            return res.status(400).json({ error: 'Payment not completed' });
        }

        if (session.metadata.type !== 'course_enrollment' ||
            session.metadata.studentId !== studentId.toString() ||
            session.metadata.courseId !== courseId.toString()) {
            return res.status(400).json({ error: 'Invalid session data' });
        }

        const Course = require("../course/model");
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }

        const Enrollment = require("../enrollment/model");
        const existingEnrollment = await Enrollment.findOne({ student: studentId, course: courseId });
        if (existingEnrollment) {
            return res.status(200).json({ message: 'Already enrolled' });
        }

        const teacherEarnings = course.price * 0.6; // 60% to teacher
        const adminEarnings = course.price * 0.4; // 40% to admin

        // Create Payment record
        const payment = new Payment({
            student: studentId,
            course: courseId,
            teacher: course.teacher,
            amount: course.price,
            teacherEarnings,
            adminEarnings,
            status: 'completed'
        });
        await payment.save();

        // Update teacher earnings
        await User.findByIdAndUpdate(course.teacher, { $inc: { earnings: teacherEarnings } });

        // Create enrollment
        const enrollment = new Enrollment({
            student: studentId,
            course: courseId,
            paymentStatus: 'paid'
        });
        await enrollment.save();

        // Update course student count
        await Course.findByIdAndUpdate(courseId, { $inc: { totalStudents: 1 } });

        res.status(200).json({ message: 'Payment processed and enrolled successfully', enrollment });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

