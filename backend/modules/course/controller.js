const Course = require("./model");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

exports.uploadThumbnail = upload.single('thumbnail');

exports.createCourse = async (req, res) => {
    try {
        const { 
            title, description, category, price, videoUrl, secondaryVideoUrl,
            zoomLink, zoomPassword, youtubeLinks, campusAddress, schedule, previewVideos 
        } = req.body;
        const teacher = req.user._id;
        const thumbnail = req.file ? req.file.filename : '';

        const newCourse = new Course({
            title,
            description,
            teacher,
            category,
            price,
            thumbnail,
            videoUrl,
            secondaryVideoUrl: secondaryVideoUrl || '',
            zoomLink: zoomLink || '',
            zoomPassword: zoomPassword || '',
            youtubeLinks: youtubeLinks ? (typeof youtubeLinks === 'string' ? JSON.parse(youtubeLinks) : youtubeLinks) : [],
            campusAddress: campusAddress || '',
            schedule: schedule ? (typeof schedule === 'string' ? JSON.parse(schedule) : schedule) : [],
            previewVideos: previewVideos ? (typeof previewVideos === 'string' ? JSON.parse(previewVideos) : previewVideos) : [],
            isApproved: true  // Auto-approved — admin can delete if needed
        });

        await newCourse.save();
        res.status(201).json({ message: "Course created successfully", course: newCourse });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find({ isApproved: true }).populate('teacher', 'name');
        res.status(200).json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getCoursesByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const courses = await Course.find({ isApproved: true, category }).populate('teacher', 'name');
        res.status(200).json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id).populate('teacher', 'name').populate('reviews.student', 'name');
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }
        
        res.status(200).json(course);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
;}

exports.getCoursesByTeacher = async (req, res) => {
    try {
        const { category } = req.query;
        let query = { teacher: req.user._id };
        
        // If category is provided, add it to the query
        if (category) {
            query.category = category;
        }
        
        const courses = await Course.find(query);
        res.status(200).json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateCourse = async (req, res) => {
    try {
        const { 
            title, description, category, price, videoUrl, secondaryVideoUrl,
            zoomLink, zoomPassword, youtubeLinks, campusAddress, schedule, previewVideos 
        } = req.body;
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (course.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        course.title = title || course.title;
        course.description = description || course.description;
        course.category = category || course.category;
        course.price = price || course.price;
        if (videoUrl !== undefined) course.videoUrl = videoUrl;
        if (secondaryVideoUrl !== undefined) course.secondaryVideoUrl = secondaryVideoUrl;
        if (zoomLink !== undefined) course.zoomLink = zoomLink;
        if (zoomPassword !== undefined) course.zoomPassword = zoomPassword;
        if (youtubeLinks !== undefined) course.youtubeLinks = typeof youtubeLinks === 'string' ? JSON.parse(youtubeLinks) : youtubeLinks;
        if (campusAddress !== undefined) course.campusAddress = campusAddress;
        if (schedule !== undefined) course.schedule = typeof schedule === 'string' ? JSON.parse(schedule) : schedule;
        if (previewVideos !== undefined) course.previewVideos = typeof previewVideos === 'string' ? JSON.parse(previewVideos) : previewVideos;

        if (req.file) {
            course.thumbnail = req.file.filename;
        }

        await course.save();
        res.status(200).json({ message: "Course updated", course });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (course.teacher.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Course.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Course deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.approveCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
        res.status(200).json({ message: "Course approved", course });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getPendingCourses = async (req, res) => {
    try {
        const courses = await Course.find({ isApproved: false }).populate('teacher', 'name');
        res.status(200).json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.addReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        const newReview = {
            student: req.user._id,
            rating,
            comment
        };

        course.reviews.push(newReview);

        // Calculate average rating
        const totalRating = course.reviews.reduce((sum, review) => sum + review.rating, 0);
        course.rating = totalRating / course.reviews.length;

        await course.save();
        res.status(201).json({ message: "Review added" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};