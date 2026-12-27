const mongoose = require("mongoose");
const Question = require("../models/Question");

const QUESTION_TYPES = ["multiple-choice", "true-false", "short-answer"];
const DIFFICULTIES = ["easy", "medium", "hard"];

const toSafeQuestion = (question) => ({
  id: question._id.toString(),
  questionText: question.questionText,
  type: question.type,
  options: question.options || [],
  correctAnswer: question.correctAnswer,
  subject: question.subject,
  difficulty: question.difficulty,
  createdAt: question.createdAt,
  updatedAt: question.updatedAt,
});

/**
 * Validate and normalize question fields from the request body.
 * createdBy from the client is ignored — the controller sets it from req.user.
 */
const normalizeQuestionInput = (body) => {
  const questionText = body.questionText ? String(body.questionText).trim() : "";
  const type = body.type ? String(body.type).trim() : "";
  const subject = body.subject ? String(body.subject).trim() : "";
  const difficulty = body.difficulty ? String(body.difficulty).trim() : "";
  const correctAnswer = body.correctAnswer ? String(body.correctAnswer).trim() : "";

  if (!questionText) {
    return { error: "Question text is required." };
  }

  if (!QUESTION_TYPES.includes(type)) {
    return { error: "Invalid question type." };
  }

  if (!subject) {
    return { error: "Subject is required." };
  }

  if (!DIFFICULTIES.includes(difficulty)) {
    return { error: "Invalid difficulty." };
  }

  if (type === "multiple-choice") {
    const rawOptions = Array.isArray(body.options) ? body.options : [];
    const options = rawOptions.map((option) => String(option).trim());

    if (options.length !== 4) {
      return { error: "Multiple choice questions must have exactly 4 options." };
    }

    if (options.some((option) => !option)) {
      return { error: "Multiple choice options cannot be empty." };
    }

    if (!correctAnswer) {
      return { error: "Correct answer is required." };
    }

    if (!options.includes(correctAnswer)) {
      return { error: "Correct answer must match one of the options." };
    }

    return {
      data: { questionText, type, options, correctAnswer, subject, difficulty },
    };
  }

  if (type === "true-false") {
    if (correctAnswer !== "True" && correctAnswer !== "False") {
      return { error: "True/False correct answer must be True or False." };
    }

    return {
      data: {
        questionText,
        type,
        options: ["True", "False"],
        correctAnswer,
        subject,
        difficulty,
      },
    };
  }

  // short-answer
  if (!correctAnswer) {
    return { error: "Correct answer is required." };
  }

  return {
    data: {
      questionText,
      type,
      options: [],
      correctAnswer,
      subject,
      difficulty,
    },
  };
};

const findOwnedQuestion = async (id, instructorId) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { status: 400, message: "Invalid question id." };
  }

  const question = await Question.findById(id);

  if (!question) {
    return { status: 404, message: "Question not found." };
  }

  // Ownership: only the instructor who created it may view/update/delete it
  if (question.createdBy.toString() !== instructorId) {
    return { status: 403, message: "You do not have permission to access this resource." };
  }

  return { question };
};

const createQuestion = async (req, res) => {
  try {
    const result = normalizeQuestionInput(req.body);

    if (result.error) {
      return res.status(400).json({ success: false, message: result.error });
    }

    const question = await Question.create({
      ...result.data,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Question created successfully.",
      question: toSafeQuestion(question),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ createdBy: req.user.id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      questions: questions.map(toSafeQuestion),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getQuestionById = async (req, res) => {
  try {
    const owned = await findOwnedQuestion(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    return res.status(200).json({
      success: true,
      question: toSafeQuestion(owned.question),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const owned = await findOwnedQuestion(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    const result = normalizeQuestionInput(req.body);

    if (result.error) {
      return res.status(400).json({ success: false, message: result.error });
    }

    owned.question.questionText = result.data.questionText;
    owned.question.type = result.data.type;
    owned.question.options = result.data.options;
    owned.question.correctAnswer = result.data.correctAnswer;
    owned.question.subject = result.data.subject;
    owned.question.difficulty = result.data.difficulty;
    // createdBy is never updated from the request body

    await owned.question.save();

    return res.status(200).json({
      success: true,
      message: "Question updated successfully.",
      question: toSafeQuestion(owned.question),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const owned = await findOwnedQuestion(req.params.id, req.user.id);

    if (owned.message) {
      return res.status(owned.status).json({
        success: false,
        message: owned.message,
      });
    }

    await owned.question.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Question deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
};
