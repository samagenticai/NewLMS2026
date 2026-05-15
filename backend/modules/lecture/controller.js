const Lecture = require("./model");
const Course = require("../course/model");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/videos/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

exports.uploadVideo = upload.single('video');

exports.createLecture = async (req, res) => {
    try {
        const { courseId, title, description, duration, order } = req.body;
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (course.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        const videoUrl = req.file ? req.file.filename : '';

        const newLecture = new Lecture({
            course: courseId,
            title,
            description,
            videoUrl,
            duration,
            order
        });

        await newLecture.save();
        res.status(201).json({ message: "Lecture created", lecture: newLecture });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getLecturesByCourse = async (req, res) => {
    try {
        const enrollment = await require("../enrollment/model").findOne({ student: req.user._id, course: req.params.courseId, paymentStatus: 'paid' });
        if (!enrollment) {
            return res.status(403).json({ message: "You have not purchased this course" });
        }

        const lectures = await Lecture.find({ course: req.params.courseId }).sort({ order: 1 });
        res.status(200).json(lectures);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateLecture = async (req, res) => {
    try {
        const { title, description, duration, order } = req.body;
        const lecture = await Lecture.findById(req.params.id).populate('course');

        if (!lecture) {
            return res.status(404).json({ message: "Lecture not found" });
        }

        if (lecture.course.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        lecture.title = title || lecture.title;
        lecture.description = description || lecture.description;
        lecture.duration = duration || lecture.duration;
        lecture.order = order || lecture.order;
        if (req.file) {
            lecture.videoUrl = req.file.filename;
        }

        await lecture.save();
        res.status(200).json({ message: "Lecture updated", lecture });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deleteLecture = async (req, res) => {
    try {
        const lecture = await Lecture.findById(req.params.id).populate('course');

        if (!lecture) {
            return res.status(404).json({ message: "Lecture not found" });
        }

        if (lecture.course.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Lecture.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Lecture deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};