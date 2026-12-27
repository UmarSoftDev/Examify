const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const ExamAttempt = require("../models/ExamAttempt");
const User = require("../models/User");
const {
  applyAutomaticGrading,
  applyManualMarks,
  loadQuestionsInOrder,
} = require("../utils/gradeAttempt");

const findOwnedExam = async (id, instructorId) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { status: 400, message: "Invalid exam id." };
  }

  const exam = await Exam.findById(id);

  if (!exam) {
    return { status: 404, message: "Exam not found." };
  }

  if (exam.createdBy.toString() !== instructorId) {
    return {
      status: 403,
      message: "You do not have permission to access this resource.",
    };
  }

  return { exam };
};

const toGradeRow = (student, attempt, exam) => {
  if (!attempt || attempt.status === "in-progress") {
    return {
      studentId: student._id.toString(),
      studentName: student.name,
      studentEmail: student.email,
      attemptId: attempt ? attempt._id.toString() : null,
      attemptStatus: attempt ? attempt.status : "not-submitted",
      obtainedMarks: null,
      totalMarks: (exam.questions || []).length,
      percentage: null,
      resultStatus: "Not submitted",
      correctCount: null,
      incorrectCount: null,
      unansweredCount: null,
      pendingCount: null,
      gradingComplete: false,
    };
  }

  return {
    studentId: student._id.toString(),
    studentName: student.name,
    studentEmail: student.email,
    attemptId: attempt._id.toString(),
    attemptStatus: attempt.status,
    obtainedMarks: attempt.obtainedMarks || 0,
    totalMarks: attempt.totalMarks || (exam.questions || []).length,
    percentage: attempt.percentage || 0,
    resultStatus: attempt.resultStatus || "Pending",
    correctCount: attempt.correctCount || 0,
    incorrectCount: attempt.incorrectCount || 0,
    unansweredCount: attempt.unansweredCount || 0,
    pendingCount: attempt.pendingCount || 0,
    gradingComplete: Boolean(attempt.gradingComplete),
  };
};

const getGradeSheet = async (req, res) => {
  try {
    const owned = await findOwnedExam(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    const exam = owned.exam;
    const students = await User.find({
      role: "student",
      batch: exam.batch,
    })
      .select("name email batch")
      .sort({ name: 1 });

    const attempts = await ExamAttempt.find({ exam: exam._id });

    for (const attempt of attempts) {
      if (attempt.status !== "in-progress" && !attempt.gradedAt) {
        await applyAutomaticGrading(attempt, exam);
      }
    }

    const attemptByStudent = new Map(
      attempts.map((attempt) => [attempt.student.toString(), attempt])
    );

    const rows = students.map((student) =>
      toGradeRow(student, attemptByStudent.get(student._id.toString()) || null, exam)
    );

    return res.status(200).json({
      success: true,
      exam: {
        id: exam._id.toString(),
        title: exam.title,
        subject: exam.subject,
        batch: exam.batch,
        passingMarks: exam.passingMarks,
        questionCount: (exam.questions || []).length,
      },
      rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getAttemptEvaluation = async (req, res) => {
  try {
    const owned = await findOwnedExam(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.attemptId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attempt id.",
      });
    }

    const attempt = await ExamAttempt.findOne({
      _id: req.params.attemptId,
      exam: owned.exam._id,
    }).populate("student", "name email");

    if (!attempt || attempt.status === "in-progress") {
      return res.status(404).json({
        success: false,
        message: "Submitted attempt not found.",
      });
    }

    if (!attempt.gradedAt) {
      await applyAutomaticGrading(attempt, owned.exam);
    }

    const questions = await loadQuestionsInOrder(owned.exam);
    const questionById = new Map(
      questions.map((question) => [question._id.toString(), question])
    );

    const evaluations = (attempt.evaluations || []).map((item) => {
      const question = questionById.get(item.question.toString());

      return {
        questionId: item.question.toString(),
        questionText: question ? question.questionText : "",
        questionType: item.questionType,
        studentAnswer: item.studentAnswer || "",
        isAnswered: Boolean(item.isAnswered),
        evaluationStatus: item.evaluationStatus,
        marksAwarded: item.marksAwarded || 0,
        maxMarks: item.maxMarks || 1,
        modelAnswer: question ? question.correctAnswer : "",
      };
    });

    return res.status(200).json({
      success: true,
      exam: {
        id: owned.exam._id.toString(),
        title: owned.exam.title,
        subject: owned.exam.subject,
        passingMarks: owned.exam.passingMarks,
      },
      student: attempt.student
        ? {
            name: attempt.student.name,
            email: attempt.student.email,
          }
        : null,
      attempt: {
        id: attempt._id.toString(),
        status: attempt.status,
        submittedAt: attempt.submittedAt,
        obtainedMarks: attempt.obtainedMarks || 0,
        autoObtainedMarks: attempt.autoObtainedMarks || 0,
        totalMarks: attempt.totalMarks || 0,
        percentage: attempt.percentage || 0,
        resultStatus: attempt.resultStatus || "Pending",
        pendingCount: attempt.pendingCount || 0,
        gradingComplete: Boolean(attempt.gradingComplete),
      },
      evaluations,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const evaluateShortAnswer = async (req, res) => {
  try {
    const owned = await findOwnedExam(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.attemptId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attempt id.",
      });
    }

    const attempt = await ExamAttempt.findOne({
      _id: req.params.attemptId,
      exam: owned.exam._id,
    });

    if (!attempt || attempt.status === "in-progress") {
      return res.status(404).json({
        success: false,
        message: "Submitted attempt not found.",
      });
    }

    const questionId = req.body.questionId ? String(req.body.questionId) : "";
    const result = await applyManualMarks(
      attempt,
      questionId,
      req.body.marksAwarded,
      owned.exam.passingMarks
    );

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Marks saved. Result totals were recalculated.",
      attempt: {
        id: result.attempt._id.toString(),
        obtainedMarks: result.attempt.obtainedMarks,
        autoObtainedMarks: result.attempt.autoObtainedMarks,
        totalMarks: result.attempt.totalMarks,
        percentage: result.attempt.percentage,
        resultStatus: result.attempt.resultStatus,
        pendingCount: result.attempt.pendingCount,
        gradingComplete: result.attempt.gradingComplete,
        correctCount: result.attempt.correctCount,
        incorrectCount: result.attempt.incorrectCount,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = {
  getGradeSheet,
  getAttemptEvaluation,
  evaluateShortAnswer,
};
