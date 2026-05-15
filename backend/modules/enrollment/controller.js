const Enrollment = require("./model");
const Course = require("../course/model");
const Payment = require("../payment/model");
const User = require("../user/model");

exports.enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        const studentId = req.user._id;

        // ❌ VALIDATION: Teachers cannot enroll in courses
        if (req.user.role === 'teacher') {
            return res.status(403).json({ message: "Teachers cannot enroll in courses" });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        const existingEnrollment = await Enrollment.findOne({ student: studentId, course: courseId });
        if (existingEnrollment) {
            return res.status(400).json({ message: "Already enrolled" });
        }

        // Create payment record
        const teacherEarnings = course.price * 0.6; // 60% to teacher
        const adminEarnings = course.price * 0.4; // 40% to admin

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

        // Create enrollment with teacher reference
        const enrollment = new Enrollment({
            student: studentId,
            course: courseId,
            teacher: course.teacher,
            paymentStatus: 'paid'
        });

        await enrollment.save();

        // Update course student count
        await Course.findByIdAndUpdate(courseId, { $inc: { totalStudents: 1 } });

        res.status(201).json({ message: "Enrolled successfully", enrollment });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Enroll after successful payment (used in payment flow from CourseEnrollmentModal)
exports.enrollAfterPayment = async (req, res) => {
    try {
        const { courseId } = req.body;
        const studentId = req.user._id;

        // ❌ VALIDATION: Teachers cannot enroll in courses
        if (req.user.role === 'teacher') {
            return res.status(403).json({ message: "Teachers cannot enroll in courses" });
        }

        const course = await Course.findById(courseId).populate('teacher');
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        const existingEnrollment = await Enrollment.findOne({ student: studentId, course: courseId });
        if (existingEnrollment) {
            return res.status(200).json({ message: "Already enrolled", enrollment: existingEnrollment });
        }

        // Create enrollment with teacher reference
        const enrollment = new Enrollment({
            student: studentId,
            course: courseId,
            teacher: course.teacher._id,
            paymentStatus: 'paid'
        });

        await enrollment.save();
        await enrollment.populate('course', 'title').populate('teacher', 'name');

        // Update course totalStudents count
        await Course.findByIdAndUpdate(courseId, { $inc: { totalStudents: 1 } });

        res.status(201).json({ message: "Enrollment successful", enrollment });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get all students for a teacher
// Shows both new students (with teacher field) and old students (check by course teacher)
exports.getStudentsByTeacher = async (req, res) => {
    try {
        const teacherId = req.user._id;
        
        // Get enrollments WITH teacher field
        const enrollmentsWithTeacher = await Enrollment.find({ teacher: teacherId })
            .populate('student', 'name email phone')
            .populate('course', 'title category teacher')
            .sort({ enrolledAt: -1 });

        // Get enrollments WITHOUT teacher field
        const enrollmentsWithoutTeacher = await Enrollment.find({ teacher: { $exists: false } })
            .populate('student', 'name email phone')
            .populate('course', 'title category teacher')
            .sort({ enrolledAt: -1 });

        // Combine: filter old enrollments by course teacher
        const oldEnrollments = enrollmentsWithoutTeacher.filter(e => 
            e.course && e.course.teacher && e.course.teacher._id.toString() === teacherId.toString()
        );

        // Apply status filter - only for new students with status field
        const filteredNew = enrollmentsWithTeacher.filter(e =>
            !e.status || ['active', 'blocked'].includes(e.status)
        );

        const enrollments = [...filteredNew, ...oldEnrollments];

        res.status(200).json(enrollments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get students for a teacher in a specific category
exports.getStudentsByTeacherAndCategory = async (req, res) => {
    try {
        const teacherId = req.user._id;
        const { category } = req.query;

        // Get enrollments WITH teacher field
        let query1 = { teacher: teacherId };
        if (category) {
            // Note: category field should be on enrollment or course
            // If it's on course, we'll filter after population
        }

        const enrollmentsWithTeacher = await Enrollment.find(query1)
            .populate('student', 'name email phone')
            .populate('course', 'title category teacher')
            .sort({ enrolledAt: -1 });

        // Get enrollments WITHOUT teacher field
        const enrollmentsWithoutTeacher = await Enrollment.find({ teacher: { $exists: false } })
            .populate('student', 'name email phone')
            .populate('course', 'title category teacher')
            .sort({ enrolledAt: -1 });

        // Combine and filter by course teacher
        const oldEnrollments = enrollmentsWithoutTeacher.filter(e => 
            e.course && e.course.teacher && e.course.teacher._id.toString() === teacherId.toString()
        );

        let enrollments = [...enrollmentsWithTeacher, ...oldEnrollments];

        // Filter by category if provided
        if (category) {
            enrollments = enrollments.filter(e => e.course && e.course.category === category);
        }

        // Filter by status - only active and blocked
        enrollments = enrollments.filter(e =>
            !e.status || ['active', 'blocked'].includes(e.status)
        );

        res.status(200).json(enrollments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get courses for a specific student
exports.getStudentCourses = async (req, res) => {
    try {
        const studentId = req.user._id;
        const enrollments = await Enrollment.find({ student: studentId, paymentStatus: 'paid' })
            .populate({
                path: 'course',
                populate: {
                    path: 'teacher',
                    select: 'name email'
                }
            });

        const courses = enrollments.map(e => ({
            ...e.course.toObject(),
            enrollmentId: e._id,
            enrolledAt: e.enrolledAt,
            progress: e.progress,
            completed: e.completed
        }));

        res.status(200).json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getMyEnrollments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ student: req.user._id, paymentStatus: 'paid' }).populate('course').populate('course.teacher', 'name');
        res.status(200).json(enrollments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getEnrollmentsByCourse = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ course: req.params.courseId }).populate('student', 'name email');
        res.status(200).json(enrollments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateProgress = async (req, res) => {
    try {
        const { progress, completed } = req.body;
        const enrollment = await Enrollment.findOneAndUpdate(
            { student: req.user._id, course: req.params.courseId },
            { progress, completed },
            { new: true }
        );

        if (!enrollment) {
            return res.status(404).json({ message: "Enrollment not found" });
        }

        res.status(200).json({ message: "Progress updated", enrollment });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.generateCertificate = async (req, res) => {
    try {
        const enrollment = await Enrollment.findOne({ student: req.user._id, course: req.params.courseId });

        if (!enrollment || !enrollment.completed) {
            return res.status(400).json({ message: "Course not completed" });
        }

        // Generate certificate URL (placeholder)
        const certificateUrl = `certificate-${enrollment._id}.pdf`;
        enrollment.certificateUrl = certificateUrl;
        await enrollment.save();

        res.status(200).json({ message: "Certificate generated", certificateUrl });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Block a student from accessing course (teacher action)
exports.blockStudent = async (req, res) => {
    try {
        const { enrollmentId } = req.params;
        const teacherId = req.user._id;

        console.log(`🔒 Attempting to block enrollment: ${enrollmentId}`);

        // Verify teacher owns this enrollment
        const enrollment = await Enrollment.findById(enrollmentId).populate('course');
        if (!enrollment) {
            return res.status(404).json({ message: "Enrollment not found" });
        }

        console.log(`Found enrollment:`, enrollment._id);
        console.log(`Enrollment teacher field:`, enrollment.teacher);
        console.log(`Course teacher:`, enrollment.course?.teacher);

        // Check if teacher matches (handles both new and old students)
        let enrollmentTeacherId = null;
        
        if (enrollment.teacher) {
            // New student with teacher field
            enrollmentTeacherId = enrollment.teacher._id || enrollment.teacher;
        } else if (enrollment.course && enrollment.course.teacher) {
            // Old student, get teacher from course
            enrollmentTeacherId = enrollment.course.teacher._id || enrollment.course.teacher;
        }

        console.log(`Current teacher ID: ${teacherId}`);
        console.log(`Enrollment teacher ID: ${enrollmentTeacherId}`);

        if (!enrollmentTeacherId || enrollmentTeacherId.toString() !== teacherId.toString()) {
            return res.status(403).json({ message: "Unauthorized - not the course teacher" });
        }

        // Update status to blocked
        enrollment.status = 'blocked';
        await enrollment.save();

        // Populate after save for response
        await enrollment.populate('student', 'name email');
        await enrollment.populate('course', 'title');

        console.log(`✅ Student blocked successfully`);

        res.status(200).json({ 
            message: "Student blocked successfully", 
            enrollment 
        });
    } catch (err) {
        console.error(`❌ Error in blockStudent:`, err.message);
        console.error(err.stack);
        res.status(500).json({ message: err.message });
    }
};

// Unblock a student (teacher action)
exports.unblockStudent = async (req, res) => {
    try {
        const { enrollmentId } = req.params;
        const teacherId = req.user._id;

        console.log(`🔓 Attempting to unblock enrollment: ${enrollmentId}`);

        // Verify teacher owns this enrollment
        const enrollment = await Enrollment.findById(enrollmentId).populate('course');
        if (!enrollment) {
            return res.status(404).json({ message: "Enrollment not found" });
        }

        // Check if teacher matches (handles both new and old students)
        let enrollmentTeacherId = null;
        
        if (enrollment.teacher) {
            enrollmentTeacherId = enrollment.teacher._id || enrollment.teacher;
        } else if (enrollment.course && enrollment.course.teacher) {
            enrollmentTeacherId = enrollment.course.teacher._id || enrollment.course.teacher;
        }

        if (!enrollmentTeacherId || enrollmentTeacherId.toString() !== teacherId.toString()) {
            return res.status(403).json({ message: "Unauthorized - not the course teacher" });
        }

        // Update status to active
        enrollment.status = 'active';
        await enrollment.save();

        // Populate after save for response
        await enrollment.populate('student', 'name email');
        await enrollment.populate('course', 'title');

        console.log(`✅ Student unblocked successfully`);

        res.status(200).json({ 
            message: "Student unblocked successfully", 
            enrollment 
        });
    } catch (err) {
        console.error(`❌ Error in unblockStudent:`, err.message);
        console.error(err.stack);
        res.status(500).json({ message: err.message });
    }
};

// Remove a student from course (delete enrollment, teacher action)
exports.removeStudent = async (req, res) => {
    try {
        const { enrollmentId } = req.params;
        const teacherId = req.user._id;

        console.log(`🗑️ Attempting to remove enrollment: ${enrollmentId}`);

        // Find enrollment and verify teacher owns it
        const enrollment = await Enrollment.findById(enrollmentId).populate('course');
        if (!enrollment) {
            return res.status(404).json({ message: "Enrollment not found" });
        }

        // Check if teacher matches (handles both new and old students)
        let enrollmentTeacherId = null;
        
        if (enrollment.teacher) {
            enrollmentTeacherId = enrollment.teacher._id || enrollment.teacher;
        } else if (enrollment.course && enrollment.course.teacher) {
            enrollmentTeacherId = enrollment.course.teacher._id || enrollment.course.teacher;
        }

        if (!enrollmentTeacherId || enrollmentTeacherId.toString() !== teacherId.toString()) {
            return res.status(403).json({ message: "Unauthorized - not the course teacher" });
        }

        const courseId = enrollment.course._id;
        const studentId = enrollment.student;

        console.log(`Deleting enrollment, course ID: ${courseId}`);

        // Delete enrollment
        await Enrollment.findByIdAndDelete(enrollmentId);

        // Update course student count
        await Course.findByIdAndUpdate(courseId, { $inc: { totalStudents: -1 } });

        console.log(`✅ Student removed successfully`);

        res.status(200).json({ 
            message: "Student removed from course successfully",
            removedStudentId: studentId,
            removedCourseId: courseId
        });
    } catch (err) {
        console.error(`❌ Error in removeStudent:`, err.message);
        console.error(err.stack);
        res.status(500).json({ message: err.message });
    }
};

// Get students with progress for teacher (enhanced version with progress)
// Handles both new students (with status field) and old students (without status/teacher field)
exports.getStudentsWithProgress = async (req, res) => {
    try {
        const teacherId = req.user._id;
        const { status } = req.query;

        // Get enrollments by teacher ID (new records)
        let query1 = { teacher: teacherId };
        
        // Get enrollments where we don't know teacher but need to check via course
        let query2 = { 
            teacher: { $exists: false }
        };

        let enrollments = [];

        // Try to get enrollments that have teacher field
        const enrollmentsWithTeacher = await Enrollment.find(query1)
            .populate('student', 'name email phone')
            .populate('course', 'title category teacher')
            .sort({ enrolledAt: -1 });

        // Try to get enrollments without teacher field and filter by course teacher
        const enrollmentsWithoutTeacher = await Enrollment.find(query2)
            .populate('student', 'name email phone')
            .populate('course', 'title category teacher')
            .sort({ enrolledAt: -1 });

        // Combine and filter: keep only those where course teacher matches OR enrollment has teacher
        enrollments = [
            ...enrollmentsWithTeacher,
            ...enrollmentsWithoutTeacher.filter(e => 
                e.course && e.course.teacher && e.course.teacher._id.toString() === teacherId.toString()
            )
        ];

        // Apply status filter if specified
        if (status && ['active', 'blocked'].includes(status)) {
            enrollments = enrollments.filter(e => e.status === status);
        } else if (!status) {
            // Default: show active, blocked, AND old students without status field
            enrollments = enrollments.filter(e => 
                !e.status || ['active', 'blocked'].includes(e.status)
            );
        }

        // Sort by date
        enrollments.sort((a, b) => new Date(b.enrolledAt) - new Date(a.enrolledAt));

        const studentsWithProgress = enrollments.map(enrollment => ({
            enrollmentId: enrollment._id,
            studentId: enrollment.student._id,
            studentName: enrollment.student.name,
            studentEmail: enrollment.student.email,
            studentPhone: enrollment.student.phone,
            courseName: enrollment.course.title,
            courseCategory: enrollment.course.category,
            enrolledAt: enrollment.enrolledAt,
            progress: enrollment.progress || 0,
            completed: enrollment.completed || false,
            status: enrollment.status || 'active',  // Old students default to 'active'
            certificateUrl: enrollment.certificateUrl || null
        }));

        res.status(200).json(studentsWithProgress);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};