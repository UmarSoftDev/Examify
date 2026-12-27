const mongoose = require("mongoose");

/**
 * One attempt per student per exam (Requirement 4).
 * Answers and review flags are stored here so a refresh can restore the session.
 * Requirement 5 stores grading totals and per-question evaluations on the same document.
 */
const answerSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    answer: {
      type: String,
      default: "",
      trim: true,
    },
    markedForReview: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const evaluationSchema = new mongoose.Schema(
  {
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    questionType: {
      type: String,
      enum: ["multiple-choice", "true-false", "short-answer"],
      required: true,
    },
    studentAnswer: {
      type: String,
      default: "",
      trim: true,
    },
    isAnswered: {
      type: Boolean,
      default: false,
    },
    evaluationStatus: {
      type: String,
      enum: ["correct", "incorrect", "unanswered", "pending", "manually-graded"],
      required: true,
    },
    marksAwarded: {
      type: Number,
      default: 0,
    },
    maxMarks: {
      type: Number,
      default: 1,
    },
  },
  { _id: false }
);

const examAttemptSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["in-progress", "submitted", "auto-submitted"],
      default: "in-progress",
    },
    answers: {
      type: [answerSchema],
      default: [],
    },
    totalQuestions: {
      type: Number,
      default: 0,
    },
    totalMarks: {
      type: Number,
      default: 0,
    },
    autoGradedCount: {
      type: Number,
      default: 0,
    },
    correctCount: {
      type: Number,
      default: 0,
    },
    incorrectCount: {
      type: Number,
      default: 0,
    },
    unansweredCount: {
      type: Number,
      default: 0,
    },
    pendingCount: {
      type: Number,
      default: 0,
    },
    autoObtainedMarks: {
      type: Number,
      default: 0,
    },
    obtainedMarks: {
      type: Number,
      default: 0,
    },
    percentage: {
      type: Number,
      default: 0,
    },
    resultStatus: {
      type: String,
      enum: ["Pending", "Passed", "Failed"],
      default: "Pending",
    },
    gradingComplete: {
      type: Boolean,
      default: false,
    },
    gradedAt: {
      type: Date,
      default: null,
    },
    evaluations: {
      type: [evaluationSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

examAttemptSchema.index({ student: 1, exam: 1 }, { unique: true });

const ExamAttempt = mongoose.model("ExamAttempt", examAttemptSchema);

module.exports = ExamAttempt;
