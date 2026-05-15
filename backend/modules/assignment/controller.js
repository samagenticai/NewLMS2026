const Assignment = require("./model");
const Enrollment = require("../enrollment/model");

exports.createAssignment = async (req, res) => {
    try {
        const { courseId, title, description, dueDate } = req.body;
        const teacher = req.user._id;

        const newAssignment = new Assignment({
            course: courseId,
            teacher,
            title,
            description,
            dueDate
        });

        await newAssignment.save();
        res.status(201).json({ message: "Assignment created successfully", assignment: newAssignment });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAssignmentsByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const assignments = await Assignment.find({ course: courseId }).sort({ dueDate: 1 });
        res.status(200).json(assignments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.submitAssignment = async (req, res) => {
    try {
        const { assignmentId, fileUrl } = req.body;
        const student = req.user._id;

        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        // Check if student already submitted
        const existingSubmissionIndex = assignment.submissions.findIndex(sub => sub.student.toString() === student.toString());
        
        if (existingSubmissionIndex !== -1) {
            assignment.submissions[existingSubmissionIndex].fileUrl = fileUrl;
            assignment.submissions[existingSubmissionIndex].submittedAt = Date.now();
        } else {
            assignment.submissions.push({ student, fileUrl });
        }

        await assignment.save();
        res.status(200).json({ message: "Assignment submitted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.gradeAssignment = async (req, res) => {
    try {
        const { assignmentId, studentId, marks, feedback } = req.body;

        const assignment = await Assignment.findOne({ _id: assignmentId, teacher: req.user._id });
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found or unauthorized" });
        }

        const submissionIndex = assignment.submissions.findIndex(sub => sub.student.toString() === studentId.toString());
        if (submissionIndex === -1) {
            return res.status(404).json({ message: "Student submission not found" });
        }

        assignment.submissions[submissionIndex].marks = marks;
        assignment.submissions[submissionIndex].feedback = feedback || '';

        await assignment.save();
        res.status(200).json({ message: "Assignment graded successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
