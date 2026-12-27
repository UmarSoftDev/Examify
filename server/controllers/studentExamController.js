const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const ExamAttempt = require("../models/ExamAttempt");
const User = require("../models/User");
const {
  getExamWindow,
  getRemainingSeconds,
  getTimeStatus,
} = require("../utils/examWindow");
const {
  AUTO_GRADED_TYPES,
  applyAutomaticGrading,
  loadQuestionsInOrder,
  toStudentResultSummary,
} = require("../utils/gradeAttempt");

const STUDENT_QUESTION_FIELDS = "questionText type options";

const toStudentQuestion = (question) => {
  if (!question || !question._id) {
    return null;
  }

  const options =
    question.type === "true-false"
      ? ["True", "False"]
      : question.options || [];

  return {
    id: question._id.toString(),
    questionText: question.questionText,
    type: question.type,
    options,
  };
};

const toPublicExam = (exam) => ({
  id: exam._id.toString(),
  title: exam.title,
  description: exam.description || "",
  subject: exam.subject,
  examDate: exam.examDate,
  startTime: exam.startTime,
  duration: exam.duration,
  batch: exam.batch,
  questionCount: (exam.questions || []).length,
});

const toPublicAnswers = (attempt) =>
  (attempt.answers || []).map((item) => ({
    questionId: item.question.toString(),
    answer: item.answer || "",
    markedForReview: Boolean(item.markedForReview),
  }));

const isAnswered = (answer) => Boolean(String(answer || "").trim());

const getStudentBatch = async (userId) => {
  const user = await User.findById(userId);
  return user && user.batch ? user.batch : "";
};

/**
 * If the exam window has closed, lock an in-progress attempt and grade it.
 * Already-submitted attempts that were never graded (older data) are graded once.
 */
const expireAttemptIfNeeded = async (attempt, exam, now = new Date()) => {
  if (!attempt) {
    return attempt;
  }

  if (attempt.status === "in-progress") {
    const { end } = getExamWindow(exam);

    if (now >= end) {
      attempt.status = "auto-submitted";
      attempt.submittedAt = now;
      await applyAutomaticGrading(attempt, exam);
    }

    return attempt;
  }

  if (!attempt.gradedAt) {
    await applyAutomaticGrading(attempt, exam);
  }

  return attempt;
};

const buildStudentEvaluations = (questions, attempt) => {
  const questionById = new Map(
    questions.map((question) => [question._id.toString(), question])
  );

  return (attempt.evaluations || []).map((item) => {
    const question = questionById.get(item.question.toString());
    const autoGraded = AUTO_GRADED_TYPES.includes(item.questionType);
    const payload = {
      questionId: item.question.toString(),
      questionText: question ? question.questionText : "",
      questionType: item.questionType,
      studentAnswer: item.studentAnswer || "",
      isAnswered: Boolean(item.isAnswered),
      evaluationStatus: item.evaluationStatus,
      marksAwarded: item.marksAwarded || 0,
      maxMarks: item.maxMarks || 1,
    };

    // Answer keys are only included after submission, and only for auto-graded types.
    if (autoGraded && question) {
      payload.correctAnswer = question.correctAnswer;
    }

    return payload;
  });
};

const toStudentResultPayload = (exam, attempt, questions, student) => ({
  exam: {
    ...toPublicExam(exam),
    passingMarks: exam.passingMarks,
  },
  student: {
    name: student.name,
    email: student.email,
  },
  attempt: {
    id: attempt._id.toString(),
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
  },
  result: {
    ...toStudentResultSummary(attempt),
    evaluations: buildStudentEvaluations(questions, attempt),
  },
});

const loadAssignedExam = async (examId, studentId) => {
  if (!mongoose.Types.ObjectId.isValid(examId)) {
    return { status: 400, message: "Invalid exam id." };
  }

  const exam = await Exam.findById(examId).populate(
    "questions",
    STUDENT_QUESTION_FIELDS
  );

  if (!exam) {
    return { status: 404, message: "Exam not found." };
  }

  const batch = await getStudentBatch(studentId);

  if (!batch) {
    return {
      status: 403,
      message: "Set your batch in Profile before accessing exams.",
    };
  }

  if (exam.batch !== batch) {
    return {
      status: 403,
      message: "You are not authorized to access this exam.",
    };
  }

  return { exam };
};

const buildAttemptPayload = (exam, attempt) => ({
  exam: toPublicExam(exam),
  questions: (exam.questions || []).map(toStudentQuestion).filter(Boolean),
  attempt: {
    id: attempt._id.toString(),
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    remainingSeconds: getRemainingSeconds(exam),
    answers: toPublicAnswers(attempt),
  },
});

const listStudentExams = async (req, res) => {
  try {
    const batch = await getStudentBatch(req.user.id);

    if (!batch) {
      return res.status(200).json({
        success: true,
        batch: "",
        exams: [],
        message: "Set your batch in Profile to see exams assigned to your class.",
      });
    }

    const exams = await Exam.find({ batch }).sort({ examDate: 1, startTime: 1 });
    const examIds = exams.map((exam) => exam._id);
    const attempts = await ExamAttempt.find({
      student: req.user.id,
      exam: { $in: examIds },
    });
    const attemptByExam = new Map(
      attempts.map((attempt) => [attempt.exam.toString(), attempt])
    );

    const now = new Date();
    const list = [];

    for (const exam of exams) {
      let attempt = attemptByExam.get(exam._id.toString()) || null;
      attempt = await expireAttemptIfNeeded(attempt, exam, now);

      const timeStatus = getTimeStatus(exam, now);
      let availability = timeStatus.code;
      let message = timeStatus.message;
      let attemptStatus = attempt ? attempt.status : null;

      if (attempt && attempt.status !== "in-progress") {
        availability = "submitted";
        message = "You have already submitted this exam.";
      } else if (attempt && attempt.status === "in-progress" && timeStatus.code === "available") {
        availability = "in-progress";
        message = "";
      }

      list.push({
        ...toPublicExam(exam),
        questionCount: (exam.questions || []).length,
        availability,
        message,
        attemptStatus,
        resultStatus:
          attempt && attempt.status !== "in-progress"
            ? attempt.resultStatus || "Pending"
            : null,
        gradingComplete: Boolean(attempt && attempt.gradingComplete),
      });
    }

    return res.status(200).json({
      success: true,
      batch,
      exams: list,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getStudentExam = async (req, res) => {
  try {
    const loaded = await loadAssignedExam(req.params.id, req.user.id);

    if (loaded.message) {
      return res.status(loaded.status).json({
        success: false,
        message: loaded.message,
      });
    }

    const now = new Date();
    let attempt = await ExamAttempt.findOne({
      student: req.user.id,
      exam: loaded.exam._id,
    });
    attempt = await expireAttemptIfNeeded(attempt, loaded.exam, now);

    const timeStatus = getTimeStatus(loaded.exam, now);
    let availability = timeStatus.code;
    let message = timeStatus.message;

    if (attempt && attempt.status !== "in-progress") {
      availability = "submitted";
      message = "You have already submitted this exam.";
    } else if (attempt && attempt.status === "in-progress" && timeStatus.code === "available") {
      availability = "in-progress";
      message = "";
    }

    return res.status(200).json({
      success: true,
      exam: toPublicExam(loaded.exam),
      availability,
      message,
      attemptStatus: attempt ? attempt.status : null,
      resultStatus:
        attempt && attempt.status !== "in-progress"
          ? attempt.resultStatus || "Pending"
          : null,
      canStart: availability === "available" || availability === "in-progress",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const startStudentExam = async (req, res) => {
  try {
    const loaded = await loadAssignedExam(req.params.id, req.user.id);

    if (loaded.message) {
      return res.status(loaded.status).json({
        success: false,
        message: loaded.message,
      });
    }

    const now = new Date();
    let attempt = await ExamAttempt.findOne({
      student: req.user.id,
      exam: loaded.exam._id,
    });
    attempt = await expireAttemptIfNeeded(attempt, loaded.exam, now);

    if (attempt && attempt.status !== "in-progress") {
      return res.status(403).json({
        success: false,
        message: "You have already submitted this exam.",
      });
    }

    const timeStatus = getTimeStatus(loaded.exam, now);

    if (timeStatus.code === "upcoming") {
      return res.status(403).json({
        success: false,
        message: timeStatus.message,
      });
    }

    if (timeStatus.code === "ended") {
      return res.status(403).json({
        success: false,
        message: timeStatus.message,
      });
    }

    if (!attempt) {
      try {
        attempt = await ExamAttempt.create({
          student: req.user.id,
          exam: loaded.exam._id,
          startedAt: now,
          status: "in-progress",
          answers: [],
        });
      } catch (error) {
        if (error.code === 11000) {
          attempt = await ExamAttempt.findOne({
            student: req.user.id,
            exam: loaded.exam._id,
          });
        } else {
          throw error;
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: "Exam started.",
      ...buildAttemptPayload(loaded.exam, attempt),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getStudentAttempt = async (req, res) => {
  try {
    const loaded = await loadAssignedExam(req.params.id, req.user.id);

    if (loaded.message) {
      return res.status(loaded.status).json({
        success: false,
        message: loaded.message,
      });
    }

    let attempt = await ExamAttempt.findOne({
      student: req.user.id,
      exam: loaded.exam._id,
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "No exam attempt found. Start the exam first.",
      });
    }

    attempt = await expireAttemptIfNeeded(attempt, loaded.exam);

    return res.status(200).json({
      success: true,
      ...buildAttemptPayload(loaded.exam, attempt),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const saveStudentAnswer = async (req, res) => {
  try {
    const loaded = await loadAssignedExam(req.params.id, req.user.id);

    if (loaded.message) {
      return res.status(loaded.status).json({
        success: false,
        message: loaded.message,
      });
    }

    let attempt = await ExamAttempt.findOne({
      student: req.user.id,
      exam: loaded.exam._id,
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "No exam attempt found. Start the exam first.",
      });
    }

    attempt = await expireAttemptIfNeeded(attempt, loaded.exam);

    if (attempt.status !== "in-progress") {
      return res.status(403).json({
        success: false,
        message: "This exam has been submitted. Answers can no longer be changed.",
      });
    }

    if (getTimeStatus(loaded.exam).code === "ended") {
      attempt = await expireAttemptIfNeeded(attempt, loaded.exam, new Date());
      return res.status(403).json({
        success: false,
        message: "Time is up. The exam has been submitted.",
      });
    }

    const questionId = req.body.questionId ? String(req.body.questionId) : "";
    const allowedIds = (loaded.exam.questions || []).map((question) =>
      question._id.toString()
    );

    if (!questionId || !allowedIds.includes(questionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid question.",
      });
    }

    const answer = req.body.answer !== undefined ? String(req.body.answer) : "";
    const markedForReview = Boolean(req.body.markedForReview);
    const existing = attempt.answers.find(
      (item) => item.question.toString() === questionId
    );

    if (existing) {
      existing.answer = answer;
      existing.markedForReview = markedForReview;
    } else {
      attempt.answers.push({
        question: questionId,
        answer,
        markedForReview,
      });
    }

    await attempt.save();

    return res.status(200).json({
      success: true,
      message: "Answer saved.",
      remainingSeconds: getRemainingSeconds(loaded.exam),
      answers: toPublicAnswers(attempt),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const submitStudentExam = async (req, res) => {
  try {
    const loaded = await loadAssignedExam(req.params.id, req.user.id);

    if (loaded.message) {
      return res.status(loaded.status).json({
        success: false,
        message: loaded.message,
      });
    }

    let attempt = await ExamAttempt.findOne({
      student: req.user.id,
      exam: loaded.exam._id,
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "No exam attempt found. Start the exam first.",
      });
    }

    attempt = await expireAttemptIfNeeded(attempt, loaded.exam);

    if (attempt.status !== "in-progress") {
      return res.status(200).json({
        success: true,
        message:
          attempt.status === "auto-submitted"
            ? "Time expired. Your exam was submitted automatically."
            : "Exam already submitted.",
        result: toStudentResultSummary(attempt),
        ...buildAttemptPayload(loaded.exam, attempt),
      });
    }

    const timedOut = getTimeStatus(loaded.exam).code === "ended";
    const autoSubmit = timedOut || Boolean(req.body.autoSubmit);

    attempt.status = autoSubmit ? "auto-submitted" : "submitted";
    attempt.submittedAt = new Date();
    await applyAutomaticGrading(attempt, loaded.exam);

    const answeredCount = attempt.answers.filter((item) => isAnswered(item.answer)).length;
    const totalQuestions = (loaded.exam.questions || []).length;

    return res.status(200).json({
      success: true,
      message: autoSubmit
        ? "Time expired. Your exam was submitted automatically."
        : "Exam submitted successfully.",
      summary: {
        answered: answeredCount,
        unanswered: Math.max(0, totalQuestions - answeredCount),
        totalQuestions,
      },
      result: toStudentResultSummary(attempt),
      ...buildAttemptPayload(loaded.exam, attempt),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

/**
 * Student result: only the logged-in student's own attempt for an assigned exam.
 * Correct answers are included only after submission (auto-graded questions).
 */
const getStudentResult = async (req, res) => {
  try {
    const loaded = await loadAssignedExam(req.params.id, req.user.id);

    if (loaded.message) {
      return res.status(loaded.status).json({
        success: false,
        message: loaded.message,
      });
    }

    let attempt = await ExamAttempt.findOne({
      student: req.user.id,
      exam: loaded.exam._id,
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "No result found for this exam.",
      });
    }

    attempt = await expireAttemptIfNeeded(attempt, loaded.exam);

    if (attempt.status === "in-progress") {
      return res.status(403).json({
        success: false,
        message: "Results are available after you submit the exam.",
      });
    }

    const questions = await loadQuestionsInOrder(loaded.exam);

    return res.status(200).json({
      success: true,
      ...toStudentResultPayload(loaded.exam, attempt, questions, req.user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = {
  listStudentExams,
  getStudentExam,
  startStudentExam,
  getStudentAttempt,
  saveStudentAnswer,
  submitStudentExam,
  getStudentResult,
};
