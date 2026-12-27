const mongoose = require("mongoose");
const { isValidBatch } = require("./batches");

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Final performance stats use only completed, graded attempts.
 * Pending short-answer work, in-progress papers, and unsubmitted attempts are excluded.
 */
const finalizedAttemptMatch = {
  status: { $in: ["submitted", "auto-submitted"] },
  gradingComplete: true,
  resultStatus: { $in: ["Passed", "Failed"] },
};

const roundOne = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 0;
  }

  return Math.round(Number(value) * 100) / 100;
};

const emptyClassStats = (totalStudents = 0) => ({
  totalStudents,
  studentsAttempted: 0,
  classAverage: 0,
  highestScore: 0,
  lowestScore: 0,
  passed: 0,
  failed: 0,
  passPercentage: 0,
  failPercentage: 0,
  resultCount: 0,
});

const parseDateBoundary = (value, endOfDay) => {
  if (!value) {
    return null;
  }

  const text = String(value).trim();

  if (!DATE_PATTERN.test(text)) {
    return { error: "Please use a valid date (YYYY-MM-DD)." };
  }

  const [year, month, day] = text.split("-").map(Number);
  const date = endOfDay
    ? new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999))
    : new Date(Date.UTC(year, month - 1, day));

  return { date };
};

const parseAnalyticsFilters = (query) => {
  const batch = query.batch ? String(query.batch).trim() : "";
  const subject = query.subject ? String(query.subject).trim() : "";
  const examId = query.examId ? String(query.examId).trim() : "";
  const fromRaw = query.from ? String(query.from).trim() : "";
  const toRaw = query.to ? String(query.to).trim() : "";

  if (batch && !isValidBatch(batch)) {
    return { error: "Invalid batch.", status: 400 };
  }

  if (examId && !mongoose.Types.ObjectId.isValid(examId)) {
    return { error: "Invalid exam id.", status: 400 };
  }

  const fromParsed = parseDateBoundary(fromRaw, false);
  if (fromParsed && fromParsed.error) {
    return { error: fromParsed.error, status: 400 };
  }

  const toParsed = parseDateBoundary(toRaw, true);
  if (toParsed && toParsed.error) {
    return { error: toParsed.error, status: 400 };
  }

  if (fromParsed?.date && toParsed?.date && fromParsed.date > toParsed.date) {
    return { error: "The start date cannot be after the end date.", status: 400 };
  }

  return {
    batch,
    subject,
    examId,
    from: fromParsed ? fromParsed.date : null,
    to: toParsed ? toParsed.date : null,
  };
};

const buildExamScopeQuery = (user, filters) => {
  const query = {};

  // Instructors only see exams they created. Admins see institutional data.
  if (user.role === "instructor") {
    query.createdBy = user.id;
  }

  if (filters.batch) {
    query.batch = filters.batch;
  }

  if (filters.subject) {
    query.subject = filters.subject;
  }

  if (filters.examId) {
    query._id = filters.examId;
  }

  if (filters.from || filters.to) {
    query.examDate = {};
    if (filters.from) {
      query.examDate.$gte = filters.from;
    }
    if (filters.to) {
      query.examDate.$lte = filters.to;
    }
  }

  return query;
};

const toPassRates = (passed, failed) => {
  const total = passed + failed;

  if (total === 0) {
    return { passPercentage: 0, failPercentage: 0 };
  }

  return {
    passPercentage: roundOne((passed / total) * 100),
    failPercentage: roundOne((failed / total) * 100),
  };
};

module.exports = {
  finalizedAttemptMatch,
  roundOne,
  emptyClassStats,
  parseAnalyticsFilters,
  buildExamScopeQuery,
  toPassRates,
};
