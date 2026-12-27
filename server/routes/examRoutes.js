const express = require("express");
const {
  createExam,
  getExams,
  getExamById,
  updateExam,
  deleteExam,
} = require("../controllers/examController");
const {
  getGradeSheet,
  getAttemptEvaluation,
  evaluateShortAnswer,
} = require("../controllers/gradeController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("instructor"));

router.post("/", createExam);
router.get("/", getExams);
router.get("/:id/grade-sheet", getGradeSheet);
router.get("/:id/attempts/:attemptId", getAttemptEvaluation);
router.put("/:id/attempts/:attemptId/evaluate", evaluateShortAnswer);
router.get("/:id", getExamById);
router.put("/:id", updateExam);
router.delete("/:id", deleteExam);

module.exports = router;
