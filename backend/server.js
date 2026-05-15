const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const cookieParser = require("cookie-parser");

dotenv.config();

const authRoutes = require("./modules/auth/routes");
const userRoutes = require("./modules/user/routes");
const courseRoutes = require("./modules/course/routes");
const lectureRoutes = require("./modules/lecture/routes");
const enrollmentRoutes = require("./modules/enrollment/routes");
const attendanceRoutes = require("./modules/attendance/routes");
const paymentRoutes = require("./modules/payment/routes");
const liveClassRoutes = require("./modules/liveClass/routes");
const teacherRoutes = require("./modules/teacher/routes");
const assignmentRoutes = require("./modules/assignment/routes");
const zoomRoutes = require("./modules/zoom/routes");
const quizRoutes = require("./modules/quiz/routes");
let reviewRoutes;
try {
  reviewRoutes = require("./modules/review/routes");
  console.log("Review routes loaded:", typeof reviewRoutes);
} catch (err) {
  console.error("ERROR loading review routes:", err.message);
  reviewRoutes = null;
}
console.log("Quiz routes loaded:", typeof quizRoutes);


const app = express();
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://localhost:5176", "http://localhost:5177", "http://localhost:3000"],
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
console.log("Attempting to connect to MongoDB Atlas...");
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
})
  .then(() => console.log("✅ MongoDB Atlas Connected Successfully"))
  .catch(err => {
    console.log("❌ MongoDB Connection Error:", err.message);
    console.log("💡 Server will continue without database. Check your MongoDB Atlas cluster.");
  });

app.use("/", authRoutes);
app.use("/user", userRoutes);
app.use("/course", courseRoutes);
app.use("/lecture", lectureRoutes);
app.use("/enrollment", enrollmentRoutes);
app.use("/attendance", attendanceRoutes);
app.use("/payment", paymentRoutes);
app.use("/live-class", liveClassRoutes);
app.use("/teacher", teacherRoutes);
app.use("/assignment", assignmentRoutes);
app.use("/zoom", zoomRoutes);
app.use("/quiz", quizRoutes);
if (reviewRoutes) {
  app.use("/review", reviewRoutes);
  console.log("✅ Review routes registered at /review");
} else {
  console.warn("⚠️ Review routes NOT registered due to loading error");
}
console.log("Quiz routes registered at /quiz");


app.listen(process.env.PORT || 5000, () => console.log(`Server running on port ${process.env.PORT || 5000}`));
