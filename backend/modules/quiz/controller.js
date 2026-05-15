const Quiz = require("./model");
const QuizAttempt = require("./attemptModel");
const Enrollment = require("../enrollment/model");

// Create Quiz
exports.createQuiz = async (req, res) => {
    try {
        const { title, description, courseId, timeLimit, passingMarks, questions, maxAttempts } = req.body;
        const teacher = req.user._id;

        // Validate questions
        if (!questions || questions.length === 0) {
            return res.status(400).json({ message: "At least one question is required" });
        }

        for (let q of questions) {
            if (!q.questionText || !q.options || q.options.length !== 4 || q.correctAnswer === undefined) {
                return res.status(400).json({ message: "Each question must have text, 4 options, and correct answer" });
            }
        }

        const newQuiz = new Quiz({
            title,
            description,
            course: courseId,
            teacher,
            timeLimit: timeLimit || null,
            passingMarks,
            questions,
            maxAttempts: maxAttempts || 1
        });

        await newQuiz.save();
        res.status(201).json({ message: "Quiz created successfully", quiz: newQuiz });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get Quizzes by Course (for teacher)
exports.getQuizzesByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const teacher = req.user._id;

        const quizzes = await Quiz.find({ course: courseId, teacher }).populate('course', 'title');
        res.json(quizzes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get Quiz by ID (for teacher to edit)
exports.getQuizById = async (req, res) => {
    try {
        const { id } = req.params;
        const teacher = req.user._id;

        const quiz = await Quiz.findOne({ _id: id, teacher });
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }
        res.json(quiz);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Update Quiz
exports.updateQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const teacher = req.user._id;
        const updates = req.body;

        const quiz = await Quiz.findOneAndUpdate(
            { _id: id, teacher },
            updates,
            { new: true }
        );

        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        res.json({ message: "Quiz updated successfully", quiz });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Delete Quiz
exports.deleteQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const teacher = req.user._id;

        const quiz = await Quiz.findOneAndDelete({ _id: id, teacher });
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        // Delete all attempts for this quiz
        await QuizAttempt.deleteMany({ quiz: id });

        res.json({ message: "Quiz deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get Quiz Results (for teacher)
exports.getQuizResults = async (req, res) => {
    try {
        const { quizId } = req.params;
        const teacher = req.user._id;

        // Verify teacher owns the quiz
        const quiz = await Quiz.findOne({ _id: quizId, teacher });
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        const attempts = await QuizAttempt.find({ quiz: quizId })
            .populate('user', 'name email')
            .sort({ submittedAt: -1 });

        res.json({
            quiz: {
                title: quiz.title,
                totalQuestions: quiz.questions.length
            },
            attempts
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get Quizzes for Student (enrolled courses)
exports.getQuizzesForStudent = async (req, res) => {
    try {
        console.log('getQuizzesForStudent called by user:', req.user._id);
        const student = req.user._id;

        // Get enrolled courses
        const enrollments = await Enrollment.find({ student }).select('course');
        const courseIds = enrollments.map(e => e.course);

        const quizzes = await Quiz.find({
            course: { $in: courseIds },
            isActive: true
        }).populate('course', 'title');

        // Add attempt info for each quiz
        const quizzesWithAttempts = await Promise.all(
            quizzes.map(async (quiz) => {
                const attempts = await QuizAttempt.find({
                    user: student,
                    quiz: quiz._id
                }).sort({ attemptNumber: -1 });

                const attemptCount = attempts.length;
                const maxAttempts = quiz.maxAttempts;
                const canAttempt = attemptCount < maxAttempts;
                const lastAttempt = attempts[0]; // most recent

                return {
                    ...quiz.toObject(),
                    attemptCount,
                    maxAttempts,
                    canAttempt,
                    lastAttempt: lastAttempt ? {
                        score: lastAttempt.score,
                        status: lastAttempt.status,
                        submittedAt: lastAttempt.submittedAt
                    } : null
                };
            })
        );

        res.json(quizzesWithAttempts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get Quiz for Attempt (without answers)
exports.getQuizForAttempt = async (req, res) => {
    try {
        const { quizId } = req.params;
        const student = req.user._id;

        // Check if student is enrolled
        const quiz = await Quiz.findById(quizId).populate('course', 'title');
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        const enrollment = await Enrollment.findOne({
            student,
            course: quiz.course._id
        });

        if (!enrollment) {
            return res.status(403).json({ message: "You are not enrolled in this course" });
        }

        // Check attempt limit
        const attemptCount = await QuizAttempt.countDocuments({
            user: student,
            quiz: quizId
        });

        if (attemptCount >= quiz.maxAttempts) {
            return res.status(403).json({ message: "Maximum attempts reached" });
        }

        // Return quiz without correct answers
        const quizForAttempt = {
            _id: quiz._id,
            title: quiz.title,
            description: quiz.description,
            timeLimit: quiz.timeLimit,
            questions: quiz.questions.map(q => ({
                questionText: q.questionText,
                options: q.options
            })),
            totalQuestions: quiz.questions.length
        };

        res.json(quizForAttempt);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Submit Quiz
exports.submitQuiz = async (req, res) => {
    try {
        const { quizId, answers, timeTaken } = req.body;
        const student = req.user._id;

        // Get quiz with answers
        const quiz = await Quiz.findById(quizId);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        // Check enrollment
        const enrollment = await Enrollment.findOne({
            student,
            course: quiz.course
        });

        if (!enrollment) {
            return res.status(403).json({ message: "You are not enrolled in this course" });
        }

        // Check attempt limit
        const attemptCount = await QuizAttempt.countDocuments({
            user: student,
            quiz: quizId
        });

        if (attemptCount >= quiz.maxAttempts) {
            return res.status(403).json({ message: "Maximum attempts reached" });
        }

        // Calculate score
        let correctAnswers = 0;
        const validatedAnswers = [];

        quiz.questions.forEach((question, index) => {
            const userAnswer = answers.find(a => a.questionIndex === index);
            const selectedAnswer = userAnswer ? userAnswer.selectedAnswer : -1;

            validatedAnswers.push({
                questionIndex: index,
                selectedAnswer
            });

            if (selectedAnswer === question.correctAnswer) {
                correctAnswers++;
            }
        });

        const score = Math.round((correctAnswers / quiz.questions.length) * 100);
        const status = score >= quiz.passingMarks ? 'pass' : 'fail';

        // Save attempt
        const attempt = new QuizAttempt({
            user: student,
            quiz: quizId,
            course: quiz.course,
            answers: validatedAnswers,
            score,
            totalQuestions: quiz.questions.length,
            correctAnswers,
            status,
            attemptNumber: attemptCount + 1,
            timeTaken
        });

        await attempt.save();

        res.json({
            message: "Quiz submitted successfully",
            result: {
                score,
                totalQuestions: quiz.questions.length,
                correctAnswers,
                status,
                passingMarks: quiz.passingMarks
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get Student Quiz Attempts
exports.getStudentAttempts = async (req, res) => {
    try {
        console.log('getStudentAttempts called by user:', req.user._id);
        const student = req.user._id;

        const attempts = await QuizAttempt.find({ user: student })
            .populate('quiz', 'title')
            .populate('course', 'title')
            .sort({ submittedAt: -1 });

        res.json(attempts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};