const Video = require("./model");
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

exports.uploadVideo = upload.single('videoFile');

exports.createVideo = async (req, res) => {
    try {
        const { title, description, course } = req.body;
        const teacher = req.user._id;
        const videoUrl = req.file ? req.file.filename : '';

        if (!title || !course || !videoUrl) {
            return res.status(400).json({ message: "All fields required" });
        }

        const newVideo = new Video({
            title,
            description,
            videoUrl,
            course,
            teacher
        });

        await newVideo.save();
        res.status(201).json({ message: "Video uploaded successfully", video: newVideo });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getTeacherVideos = async (req, res) => {
    try {
        const teacher = req.user._id;
        const videos = await Video.find({ teacher }).populate('course', 'title');
        res.status(200).json(videos);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getCourseVideos = async (req, res) => {
    try {
        const { courseId } = req.params;
        const videos = await Video.find({ course: courseId }).sort({ order: 1 });
        res.status(200).json(videos);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateVideo = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description } = req.body;

        const video = await Video.findByIdAndUpdate(
            id,
            { title, description },
            { new: true }
        );

        res.status(200).json({ message: "Video updated successfully", video });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deleteVideo = async (req, res) => {
    try {
        const { id } = req.params;
        await Video.findByIdAndDelete(id);
        res.status(200).json({ message: "Video deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};