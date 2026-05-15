const Attendance = require("./model");
const Course = require("../course/model");

exports.markAttendance = async (req, res) => {
    try {
        const { courseId, date, studentId, isPresent } = req.body;

        const attendance = await Attendance.findOneAndUpdate(
            { course: courseId, date, student: studentId },
            { isPresent },
            { new: true, upsert: true }
        );

        res.status(200).json({ message: "Attendance marked", attendance });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAttendanceByCourse = async (req, res) => {
    try {
        const { courseId, date } = req.params;
        const query = { course: courseId };
        if (date) query.date = date; // If date is provided, filter by it
        
        const attendance = await Attendance.find(query).populate('student', 'name email');
        res.status(200).json(attendance);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getMyAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.find({ student: req.user._id }).populate('course', 'title category');
        res.status(200).json(attendance);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};