const LiveClass = require("./model");
const Course = require("../course/model");
const zoomService = require("../../services/zoomService");

exports.createLiveClass = async (req, res) => {
    try {
        const { courseId, title, description, scheduledAt, duration } = req.body;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (course.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        // Generate Zoom Meeting automatically
        let meetingId = '';
        let zoomLink = '';
        let startUrl = '';

        try {
            const meeting = await zoomService.createMeeting({
                topic: title,
                startTime: new Date(scheduledAt).toISOString(),
                duration: duration || 60,
                description: description || `Live class for course: ${course.title}`
            });

            meetingId = meeting.meetingId;
            zoomLink = meeting.joinUrl;
            startUrl = meeting.startUrl;
        } catch (zoomError) {
            console.error('Failed to create Zoom meeting:', zoomError.message);
            return res.status(500).json({ 
                message: "Failed to create Zoom meeting",
                error: zoomError.message 
            });
        }

        const newLiveClass = new LiveClass({
            course: courseId,
            teacher: req.user._id,
            title,
            description,
            scheduledAt,
            duration: duration || 60,
            meetingId,
            zoomLink,
            startUrl
        });

        await newLiveClass.save();
        
        res.status(201).json({ 
            message: "Live class scheduled with Zoom meeting", 
            liveClass: newLiveClass 
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getLiveClassesByCourse = async (req, res) => {
    try {
        const liveClasses = await LiveClass.find({ course: req.params.courseId }).populate('teacher', 'name');
        res.status(200).json(liveClasses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getMyLiveClasses = async (req, res) => {
    try {
        const { category } = req.query;
        const teacher = req.user._id;

        // First, find courses for this teacher in the specified category
        let courseQuery = { teacher };
        if (category) {
            courseQuery.category = category;
        }

        const Course = require("../course/model");
        const courses = await Course.find(courseQuery, '_id');
        const courseIds = courses.map(c => c._id);

        // Now find live classes for these courses
        const liveClasses = await LiveClass.find({ course: { $in: courseIds } }).populate('course', 'title category');
        res.status(200).json(liveClasses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateLiveClass = async (req, res) => {
    try {
        const { title, description, scheduledAt, duration } = req.body;
        const liveClass = await LiveClass.findById(req.params.id);

        if (!liveClass) {
            return res.status(404).json({ message: "Live class not found" });
        }

        if (liveClass.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        liveClass.title = title || liveClass.title;
        liveClass.description = description || liveClass.description;
        liveClass.scheduledAt = scheduledAt || liveClass.scheduledAt;
        liveClass.duration = duration || liveClass.duration;

        // If meeting details changed, update Zoom meeting
        if ((title || description || scheduledAt || duration) && liveClass.meetingId) {
            try {
                await zoomService.updateMeeting(liveClass.meetingId, {
                    topic: liveClass.title,
                    start_time: new Date(liveClass.scheduledAt).toISOString(),
                    duration: liveClass.duration,
                    description: liveClass.description
                });
            } catch (zoomError) {
                console.error('Failed to update Zoom meeting:', zoomError.message);
            }
        }

        await liveClass.save();
        res.status(200).json({ message: "Live class updated", liveClass });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deleteLiveClass = async (req, res) => {
    try {
        const liveClass = await LiveClass.findById(req.params.id);

        if (!liveClass) {
            return res.status(404).json({ message: "Live class not found" });
        }

        if (liveClass.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        // Delete Zoom Meeting
        if (liveClass.meetingId) {
            try {
                await zoomService.deleteMeeting(liveClass.meetingId);
            } catch (zoomError) {
                console.error('Failed to delete Zoom meeting:', zoomError.message);
            }
        }

        await LiveClass.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Live class deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAllLiveClasses = async (req, res) => {
    try {
        const liveClasses = await LiveClass.find().populate('course', 'title').populate('teacher', 'name');
        res.status(200).json(liveClasses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getTeacherLiveClasses = async (req, res) => {
    try {
        const teacher = req.user._id;
        const liveClasses = await LiveClass.find({ teacher }).populate('course', 'title');
        res.status(200).json(liveClasses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getCourseLiveClasses = async (req, res) => {
    try {
        const { courseId } = req.params;
        const liveClasses = await LiveClass.find({ course: courseId }).sort({ scheduledAt: 1 });
        res.status(200).json(liveClasses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getLiveClassCount = async (req, res) => {
    try {
        const teacher = req.user._id;
        const count = await LiveClass.countDocuments({ teacher });
        res.status(200).json({ count });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * Get Live Classes for Students (enrolled in courses)
 * SECURITY: Only returns live classes for courses the student is enrolled in
 */
exports.getStudentLiveClasses = async (req, res) => {
    try {
        const student = req.user._id;
        const Enrollment = require("../enrollment/model");

        console.log(`\n📺 Student requesting live classes: ${student}`);

        // Get all courses student is enrolled in
        const enrollments = await Enrollment.find({ student }).select('course');
        const courseIds = enrollments.map(e => e.course);

        console.log(`   Enrolled in ${courseIds.length} courses: ${courseIds.join(', ')}`);

        // Get all live classes for those courses (both upcoming and past)
        const liveClasses = await LiveClass.find({ 
            course: { $in: courseIds }
        })
            .populate({
                path: 'course',
                select: 'title teacher category'
            })
            .populate({
                path: 'teacher',
                select: 'name email avatar'
            })
            .sort({ scheduledAt: -1 }); // Most recent first

        console.log(`   Found ${liveClasses.length} live classes for enrolled courses`);
        liveClasses.forEach(lc => {
            console.log(`   - ${lc.title} (Course: ${lc.course?.title})`);
        });

        res.status(200).json(liveClasses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * Join a Live Class (add student to attendees)
 * SECURITY: Verifies student is enrolled in the course before allowing join
 */
exports.joinLiveClass = async (req, res) => {
    try {
        const { liveClassId } = req.params;
        const student = req.user._id;

        console.log(`\n🎓 Student ${student} attempting to join live class ${liveClassId}`);

        const liveClass = await LiveClass.findById(liveClassId)
            .populate('course', 'title _id')
            .populate('teacher', 'name _id');
            
        if (!liveClass) {
            console.log(`   ❌ Live class not found: ${liveClassId}`);
            return res.status(404).json({ message: "Live class not found" });
        }

        console.log(`   📚 Live class: "${liveClass.title}" (Course: ${liveClass.course?.title})`);

        // SECURITY CHECK 1: Verify student is enrolled in the course
        const Enrollment = require("../enrollment/model");
        const enrollment = await Enrollment.findOne({
            student,
            course: liveClass.course._id
        });

        if (!enrollment) {
            console.log(`   ❌ ACCESS DENIED: Student NOT enrolled in course ${liveClass.course._id}`);
            return res.status(403).json({ 
                message: "You are not enrolled in this course",
                error: "ENROLLMENT_REQUIRED"
            });
        }

        console.log(`   ✅ Enrollment verified: Student enrolled in "${liveClass.course.title}"`);

        // SECURITY CHECK 2: Verify class hasn't ended (optional - allow late joiners)
        const now = new Date();
        const classEndTime = new Date(new Date(liveClass.scheduledAt).getTime() + liveClass.duration * 60 * 1000);
        
        if (now > classEndTime) {
            console.log(`   ⏰ Warning: Class has ended (ended at ${classEndTime})`);
            // Don't reject, but log it
        }

        // Add to attendees if not already there
        if (!liveClass.attendees.includes(student)) {
            liveClass.attendees.push(student);
            await liveClass.save();
            console.log(`   ✅ Added student to attendees`);
        } else {
            console.log(`   ℹ️  Student already in attendees`);
        }

        console.log(`   ✅ JOIN ALLOWED - Sending Zoom meeting details\n`);

        res.status(200).json({ 
            message: "Joined live class",
            meetingId: liveClass.meetingId,
            zoomLink: liveClass.zoomLink,
            liveClass
        });
    } catch (err) {
        console.log(`   ❌ ERROR: ${err.message}\n`);
        res.status(500).json({ message: err.message });
    }
};