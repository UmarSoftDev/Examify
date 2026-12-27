const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const Question = require("../models/Question");

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const toSafeQuestion = (question) => {
  if (!question || !question._id) {
    return null;
  }

  return {
    id: question._id.toString(),
    questionText: question.questionText,
    type: question.type,
    subject: question.subject,
    difficulty: question.difficulty,
  };
};

const toSafeExam = (exam) => ({
  id: exam._id.toString(),
  title: exam.title,
  description: exam.description || "",
  subject: exam.subject,
  examDate: exam.examDate,
  startTime: exam.startTime,
  duration: exam.duration,
  passingMarks: exam.passingMarks,
  batch: exam.batch,
  questions: (exam.questions || []).map(toSafeQuestion).filter(Boolean),
  questionCount: (exam.questions || []).length,
  createdAt: exam.createdAt,
  updatedAt: exam.updatedAt,
});

/**
 * Validate exam fields and confirm every question ID belongs to this instructor.
 */
const normalizeExamInput = async (body, instructorId) => {
  const title = body.title ? String(body.title).trim() : "";
  const description = body.description ? String(body.description).trim() : "";
  const subject = body.subject ? String(body.subject).trim() : "";
  const examDateRaw = body.examDate ? String(body.examDate).trim() : "";
  // Browsers may send "10:00" or "10:00:00" — keep hours and minutes only
  const startTime = body.startTime
    ? String(body.startTime).trim().slice(0, 5)
    : "";
  const batch = body.batch ? String(body.batch).trim() : "";
  const duration = Number(body.duration);
  const passingMarks = Number(body.passingMarks);
  const questionIds = Array.isArray(body.questions) ? body.questions : [];

  if (!title) {
    return { error: "Exam title is required.", status: 400 };
  }

  if (!subject) {
    return { error: "Subject is required.", status: 400 };
  }

  if (!DATE_PATTERN.test(examDateRaw)) {
    return { error: "Please enter a valid exam date.", status: 400 };
  }

  if (!TIME_PATTERN.test(startTime)) {
    return { error: "Please enter a valid start time.", status: 400 };
  }

  if (!Number.isInteger(duration) || duration <= 0) {
    return { error: "Duration must be a number greater than 0.", status: 400 };
  }

  if (!Number.isInteger(passingMarks) || passingMarks < 0) {
    return { error: "Passing marks must be 0 or greater.", status: 400 };
  }

  if (!batch) {
    return { error: "Student batch is required.", status: 400 };
  }

  const uniqueIds = [...new Set(questionIds.map((id) => String(id)))];

  if (uniqueIds.length === 0) {
    return { error: "Please select at least one question.", status: 400 };
  }

  if (uniqueIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
    return { error: "One or more selected questions are invalid.", status: 400 };
  }

  const foundQuestions = await Question.find({ _id: { $in: uniqueIds } });

  if (foundQuestions.length !== uniqueIds.length) {
    return { error: "One or more selected questions were not found.", status: 400 };
  }

  const hasForeignQuestion = foundQuestions.some(
    (question) => question.createdBy.toString() !== instructorId
  );

  if (hasForeignQuestion) {
    return {
      error: "You can only select questions from your own question bank.",
      status: 403,
    };
  }

  // Simple configuration rule: each selected question is worth 1 mark
  if (passingMarks > uniqueIds.length) {
    return {
      error: "Passing marks cannot be greater than the number of selected questions.",
      status: 400,
    };
  }

  const [year, month, day] = examDateRaw.split("-").map(Number);
  const examDate = new Date(Date.UTC(year, month - 1, day));

  return {
    data: {
      title,
      description,
      subject,
      examDate,
      startTime,
      duration,
      passingMarks,
      batch,
      questions: uniqueIds,
    },
  };
};

const findOwnedExam = async (id, instructorId) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { status: 400, message: "Invalid exam id." };
  }

  const exam = await Exam.findById(id).populate(
    "questions",
    "questionText type subject difficulty"
  );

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

const createExam = async (req, res) => {
  try {
    const result = await normalizeExamInput(req.body, req.user.id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const exam = await Exam.create({
      ...result.data,
      createdBy: req.user.id,
    });

    const populated = await Exam.findById(exam._id).populate(
      "questions",
      "questionText type subject difficulty"
    );

    return res.status(201).json({
      success: true,
      message: "Exam created successfully.",
      exam: toSafeExam(populated),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getExams = async (req, res) => {
  try {
    const exams = await Exam.find({ createdBy: req.user.id })
      .populate("questions", "questionText type subject difficulty")
      .sort({ examDate: 1, startTime: 1 });

    return res.status(200).json({
      success: true,
      exams: exams.map(toSafeExam),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getExamById = async (req, res) => {
  try {
    const owned = await findOwnedExam(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    return res.status(200).json({
      success: true,
      exam: toSafeExam(owned.exam),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const updateExam = async (req, res) => {
  try {
    const owned = await findOwnedExam(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    const result = await normalizeExamInput(req.body, req.user.id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    owned.exam.title = result.data.title;
    owned.exam.description = result.data.description;
    owned.exam.subject = result.data.subject;
    owned.exam.examDate = result.data.examDate;
    owned.exam.startTime = result.data.startTime;
    owned.exam.duration = result.data.duration;
    owned.exam.passingMarks = result.data.passingMarks;
    owned.exam.batch = result.data.batch;
    owned.exam.questions = result.data.questions;
    // createdBy is never updated from the request body

    await owned.exam.save();

    const populated = await Exam.findById(owned.exam._id).populate(
      "questions",
      "questionText type subject difficulty"
    );

    return res.status(200).json({
      success: true,
      message: "Exam updated successfully.",
      exam: toSafeExam(populated),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const deleteExam = async (req, res) => {
  try {
    const owned = await findOwnedExam(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    await owned.exam.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Exam deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = {
  createExam,
  getExams,
  getExamById,
  updateExam,
  deleteExam,
};
