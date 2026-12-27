const Question = require("../models/Question");

/**
 * Existing exam configuration (Requirement 3): each selected question is worth 1 mark.
 * Negative marking is not used.
 */
const MARKS_PER_QUESTION = 1;

const AUTO_GRADED_TYPES = ["multiple-choice", "true-false"];

const normalizeAnswer = (value) => String(value || "").trim();

const isAnswered = (value) => Boolean(normalizeAnswer(value));

const answersMatch = (studentAnswer, correctAnswer) =>
  normalizeAnswer(studentAnswer).toLowerCase() ===
  normalizeAnswer(correctAnswer).toLowerCase();

const getQuestionIds = (exam) =>
  (exam.questions || []).map((question) =>
    question && question._id ? question._id : question
  );

const loadQuestionsInOrder = async (exam) => {
  const ids = getQuestionIds(exam);
  const docs = await Question.find({ _id: { $in: ids } });
  const byId = new Map(docs.map((doc) => [doc._id.toString(), doc]));

  return ids.map((id) => byId.get(id.toString())).filter(Boolean);
};

const roundPercentage = (obtainedMarks, availableMarks) => {
  if (!availableMarks || availableMarks <= 0) {
    return 0;
  }

  return Math.round((obtainedMarks / availableMarks) * 10000) / 100;
};

const resolvePassFail = (obtainedMarks, passingMarks, gradingComplete) => {
  if (!gradingComplete) {
    return "Pending";
  }

  return obtainedMarks >= passingMarks ? "Passed" : "Failed";
};

/**
 * Build per-question evaluations and totals from stored answers and the question bank.
 * Short-answer items are never auto-marked; they stay pending for the instructor.
 */
const computeGrading = (questions, answers, passingMarks) => {
  const answerByQuestion = new Map(
    (answers || []).map((item) => [
      item.question.toString(),
      item.answer || "",
    ])
  );

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let pendingCount = 0;
  let autoGradedCount = 0;
  let autoObtainedMarks = 0;
  let obtainedMarks = 0;
  const evaluations = [];

  questions.forEach((question) => {
    const questionId = question._id.toString();
    const studentAnswer = answerByQuestion.has(questionId)
      ? answerByQuestion.get(questionId)
      : "";
    const answered = isAnswered(studentAnswer);
    const maxMarks = MARKS_PER_QUESTION;

    if (question.type === "short-answer") {
      pendingCount += 1;
      if (!answered) {
        unansweredCount += 1;
      }

      evaluations.push({
        question: question._id,
        questionType: question.type,
        studentAnswer,
        isAnswered: answered,
        evaluationStatus: "pending",
        marksAwarded: 0,
        maxMarks,
      });
      return;
    }

    autoGradedCount += 1;

    if (!answered) {
      unansweredCount += 1;
      evaluations.push({
        question: question._id,
        questionType: question.type,
        studentAnswer: "",
        isAnswered: false,
        evaluationStatus: "unanswered",
        marksAwarded: 0,
        maxMarks,
      });
      return;
    }

    const isCorrect = answersMatch(studentAnswer, question.correctAnswer);

    if (isCorrect) {
      correctCount += 1;
      autoObtainedMarks += maxMarks;
      obtainedMarks += maxMarks;
      evaluations.push({
        question: question._id,
        questionType: question.type,
        studentAnswer,
        isAnswered: true,
        evaluationStatus: "correct",
        marksAwarded: maxMarks,
        maxMarks,
      });
      return;
    }

    incorrectCount += 1;
    evaluations.push({
      question: question._id,
      questionType: question.type,
      studentAnswer,
      isAnswered: true,
      evaluationStatus: "incorrect",
      marksAwarded: 0,
      maxMarks,
    });
  });

  const totalQuestions = questions.length;
  const totalMarks = totalQuestions * MARKS_PER_QUESTION;
  const gradingComplete = pendingCount === 0;
  // Percentage uses marks from questions that have already been evaluated.
  const availableMarks = totalMarks - pendingCount * MARKS_PER_QUESTION;
  const percentage = roundPercentage(obtainedMarks, availableMarks);

  return {
    totalQuestions,
    totalMarks,
    autoGradedCount,
    correctCount,
    incorrectCount,
    unansweredCount,
    pendingCount,
    autoObtainedMarks,
    obtainedMarks,
    percentage,
    resultStatus: resolvePassFail(obtainedMarks, passingMarks, gradingComplete),
    gradingComplete,
    evaluations,
  };
};

const applyComputedFields = (attempt, computed) => {
  attempt.totalQuestions = computed.totalQuestions;
  attempt.totalMarks = computed.totalMarks;
  attempt.autoGradedCount = computed.autoGradedCount;
  attempt.correctCount = computed.correctCount;
  attempt.incorrectCount = computed.incorrectCount;
  attempt.unansweredCount = computed.unansweredCount;
  attempt.pendingCount = computed.pendingCount;
  attempt.autoObtainedMarks = computed.autoObtainedMarks;
  attempt.obtainedMarks = computed.obtainedMarks;
  attempt.percentage = computed.percentage;
  attempt.resultStatus = computed.resultStatus;
  attempt.gradingComplete = computed.gradingComplete;
  attempt.evaluations = computed.evaluations;
};

/**
 * Run automatic grading once. Repeated submit/expire calls do not change marks.
 */
const applyAutomaticGrading = async (attempt, exam) => {
  if (!attempt || attempt.gradedAt) {
    return attempt;
  }

  const questions = await loadQuestionsInOrder(exam);
  const computed = computeGrading(questions, attempt.answers, exam.passingMarks);
  applyComputedFields(attempt, computed);
  attempt.gradedAt = new Date();
  await attempt.save();
  return attempt;
};

/**
 * Recalculate totals after an instructor assigns marks to a short-answer question.
 */
const recalculateFromEvaluations = (attempt, passingMarks) => {
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let pendingCount = 0;
  let autoGradedCount = 0;
  let autoObtainedMarks = 0;
  let obtainedMarks = 0;

  (attempt.evaluations || []).forEach((item) => {
    obtainedMarks += Number(item.marksAwarded) || 0;

    if (!item.isAnswered) {
      unansweredCount += 1;
    }

    if (item.questionType === "short-answer") {
      if (item.evaluationStatus === "pending") {
        pendingCount += 1;
        return;
      }

      if (item.marksAwarded >= item.maxMarks) {
        correctCount += 1;
      } else if (item.isAnswered && item.marksAwarded === 0) {
        incorrectCount += 1;
      }

      return;
    }

    autoGradedCount += 1;
    autoObtainedMarks += Number(item.marksAwarded) || 0;

    if (item.evaluationStatus === "correct") {
      correctCount += 1;
    } else if (item.evaluationStatus === "incorrect") {
      incorrectCount += 1;
    }
  });

  const totalQuestions = (attempt.evaluations || []).length;
  const totalMarks = totalQuestions * MARKS_PER_QUESTION;
  const gradingComplete = pendingCount === 0;
  const availableMarks = totalMarks - pendingCount * MARKS_PER_QUESTION;

  attempt.totalQuestions = totalQuestions;
  attempt.totalMarks = totalMarks;
  attempt.autoGradedCount = autoGradedCount;
  attempt.correctCount = correctCount;
  attempt.incorrectCount = incorrectCount;
  attempt.unansweredCount = unansweredCount;
  attempt.pendingCount = pendingCount;
  attempt.autoObtainedMarks = autoObtainedMarks;
  attempt.obtainedMarks = obtainedMarks;
  attempt.percentage = roundPercentage(obtainedMarks, availableMarks);
  attempt.gradingComplete = gradingComplete;
  attempt.resultStatus = resolvePassFail(obtainedMarks, passingMarks, gradingComplete);
};

const applyManualMarks = async (attempt, questionId, marksAwarded, passingMarks) => {
  const evaluation = (attempt.evaluations || []).find(
    (item) => item.question.toString() === String(questionId)
  );

  if (!evaluation) {
    return { error: "Question not found on this attempt.", status: 404 };
  }

  if (evaluation.questionType !== "short-answer") {
    return {
      error: "Only short-answer questions can be evaluated manually.",
      status: 400,
    };
  }

  const marks = Number(marksAwarded);

  if (!Number.isFinite(marks) || marks < 0) {
    return { error: "Marks must be 0 or greater.", status: 400 };
  }

  if (marks > evaluation.maxMarks) {
    return {
      error: `Assigned marks cannot exceed ${evaluation.maxMarks}.`,
      status: 400,
    };
  }

  evaluation.marksAwarded = marks;
  evaluation.evaluationStatus = "manually-graded";
  attempt.markModified("evaluations");
  recalculateFromEvaluations(attempt, passingMarks);
  await attempt.save();

  return { attempt };
};

const toStudentResultSummary = (attempt) => ({
  totalQuestions: attempt.totalQuestions || 0,
  totalMarks: attempt.totalMarks || 0,
  autoGradedCount: attempt.autoGradedCount || 0,
  correctCount: attempt.correctCount || 0,
  incorrectCount: attempt.incorrectCount || 0,
  unansweredCount: attempt.unansweredCount || 0,
  pendingCount: attempt.pendingCount || 0,
  autoObtainedMarks: attempt.autoObtainedMarks || 0,
  obtainedMarks: attempt.obtainedMarks || 0,
  percentage: attempt.percentage || 0,
  resultStatus: attempt.resultStatus || "Pending",
  gradingComplete: Boolean(attempt.gradingComplete),
});

module.exports = {
  MARKS_PER_QUESTION,
  AUTO_GRADED_TYPES,
  loadQuestionsInOrder,
  computeGrading,
  applyAutomaticGrading,
  applyManualMarks,
  toStudentResultSummary,
};
