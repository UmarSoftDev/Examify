const express = require("express");
const { getStudentDashboard } = require("../controllers/dashboardController");
const {
  listStudentExams,
  getStudentExam,
  startStudentExam,
  getStudentAttempt,
  saveStudentAnswer,
  submitStudentExam,
  getStudentResult,
} = require("../controllers/studentExamController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("student"));

router.get("/dashboard", getStudentDashboard);
router.get("/exams", listStudentExams);
router.get("/exams/:id", getStudentExam);
router.post("/exams/:id/start", startStudentExam);
router.get("/exams/:id/attempt", getStudentAttempt);
router.put("/exams/:id/answers", saveStudentAnswer);
router.post("/exams/:id/submit", submitStudentExam);
router.get("/exams/:id/result", getStudentResult);

module.exports = router;
