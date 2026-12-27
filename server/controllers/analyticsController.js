const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const ExamAttempt = require("../models/ExamAttempt");
const User = require("../models/User");
const {
  finalizedAttemptMatch,
  roundOne,
  emptyClassStats,
  parseAnalyticsFilters,
  buildExamScopeQuery,
  toPassRates,
} = require("../utils/analytics");

const toExamOption = (exam) => ({
  id: exam._id.toString(),
  title: exam.title,
  subject: exam.subject,
  batch: exam.batch,
  examDate: exam.examDate,
});

const summarizeAttempts = (attempts) => {
  if (!attempts.length) {
    return {
      totalAttempted: 0,
      totalPassed: 0,
      totalFailed: 0,
      averagePercentage: 0,
      highestMarks: null,
      lowestMarks: null,
    };
  }

  const percentages = attempts.map((item) => item.percentage || 0);
  const marks = attempts.map((item) => item.obtainedMarks || 0);
  const passed = attempts.filter((item) => item.resultStatus === "Passed").length;
  const failed = attempts.filter((item) => item.resultStatus === "Failed").length;

  return {
    totalAttempted: attempts.length,
    totalPassed: passed,
    totalFailed: failed,
    averagePercentage: roundOne(
      percentages.reduce((sum, value) => sum + value, 0) / attempts.length
    ),
    highestMarks: Math.max(...marks),
    lowestMarks: Math.min(...marks),
  };
};

const subjectBreakdown = (attempts) => {
  const bySubject = new Map();

  attempts.forEach((attempt) => {
    const exam = attempt.exam;
    if (!exam || !exam.subject) {
      return;
    }

    if (!bySubject.has(exam.subject)) {
      bySubject.set(exam.subject, { percentages: [], count: 0 });
    }

    const entry = bySubject.get(exam.subject);
    entry.percentages.push(attempt.percentage || 0);
    entry.count += 1;
  });

  return [...bySubject.entries()]
    .map(([subject, entry]) => ({
      subject,
      examCount: entry.count,
      averagePercentage: roundOne(
        entry.percentages.reduce((sum, value) => sum + value, 0) / entry.count
      ),
    }))
    .sort((a, b) => a.subject.localeCompare(b.subject));
};

const buildStudentReport = (student, attempts) => {
  const history = attempts
    .filter((attempt) => attempt.exam && attempt.exam._id)
    .sort((a, b) => {
      const dateA = a.exam.examDate ? new Date(a.exam.examDate).getTime() : 0;
      const dateB = b.exam.examDate ? new Date(b.exam.examDate).getTime() : 0;
      return dateA - dateB;
    })
    .map((attempt) => ({
      examId: attempt.exam._id.toString(),
      exam: attempt.exam.title,
      subject: attempt.exam.subject,
      examDate: attempt.exam.examDate,
      obtainedMarks: attempt.obtainedMarks || 0,
      totalMarks: attempt.totalMarks || 0,
      percentage: attempt.percentage || 0,
      status: attempt.resultStatus,
    }));

  return {
    student: {
      id: student._id.toString(),
      name: student.name,
      email: student.email,
      batch: student.batch || "",
    },
    summary: summarizeAttempts(attempts.filter((attempt) => attempt.exam)),
    subjects: subjectBreakdown(attempts),
    history,
    trend: history.map((item) => ({
      exam: item.exam,
      examDate: item.examDate,
      percentage: item.percentage,
    })),
  };
};

const loadFinalizedAttempts = async (match) => {
  return ExamAttempt.find(match)
    .populate("exam", "title subject examDate batch")
    .populate("student", "name email batch")
    .sort({ submittedAt: 1 });
};

const getAnalyticsOptions = async (req, res) => {
  try {
    if (req.user.role === "student") {
      const attempts = await loadFinalizedAttempts({
        ...finalizedAttemptMatch,
        student: req.user.id,
      });
      const subjects = [
        ...new Set(
          attempts
            .map((attempt) => attempt.exam && attempt.exam.subject)
            .filter(Boolean)
        ),
      ].sort();

      return res.status(200).json({
        success: true,
        batches: [],
        subjects,
        exams: [],
      });
    }

    const exams = await Exam.find(buildExamScopeQuery(req.user, {})).sort({
      examDate: 1,
      title: 1,
    });

    const batches = [...new Set(exams.map((exam) => exam.batch).filter(Boolean))].sort();
    const subjects = [...new Set(exams.map((exam) => exam.subject).filter(Boolean))].sort();

    return res.status(200).json({
      success: true,
      batches,
      subjects,
      exams: exams.map(toExamOption),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getMyAnalytics = async (req, res) => {
  try {
    const subject = req.query.subject ? String(req.query.subject).trim() : "";
    const attempts = await loadFinalizedAttempts({
      ...finalizedAttemptMatch,
      student: req.user.id,
    });

    const filtered = subject
      ? attempts.filter((attempt) => attempt.exam && attempt.exam.subject === subject)
      : attempts;

    const student = {
      _id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      batch: req.user.batch || "",
    };

    return res.status(200).json({
      success: true,
      ...buildStudentReport(student, filtered),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const instructorAuthorizedBatches = async (instructorId) => {
  const exams = await Exam.find({ createdBy: instructorId }).select("batch");
  return [...new Set(exams.map((exam) => exam.batch).filter(Boolean))];
};

const getStudentAnalytics = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student id.",
      });
    }

    const student = await User.findById(req.params.studentId);

    if (!student || student.role !== "student") {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const examQuery = {};

    if (req.user.role === "instructor") {
      const batches = await instructorAuthorizedBatches(req.user.id);

      if (!student.batch || !batches.includes(student.batch)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to view this student's analytics.",
        });
      }

      examQuery.createdBy = req.user.id;
    }

    const exams = await Exam.find(examQuery).select("_id");
    const examIds = exams.map((exam) => exam._id);
    const subject = req.query.subject ? String(req.query.subject).trim() : "";

    const attempts = await loadFinalizedAttempts({
      ...finalizedAttemptMatch,
      student: student._id,
      exam: { $in: examIds },
    });

    const filtered = subject
      ? attempts.filter((attempt) => attempt.exam && attempt.exam.subject === subject)
      : attempts;

    return res.status(200).json({
      success: true,
      ...buildStudentReport(student, filtered),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

const getOverviewAnalytics = async (req, res) => {
  try {
    const parsed = parseAnalyticsFilters(req.query);

    if (parsed.error) {
      return res.status(parsed.status).json({
        success: false,
        message: parsed.error,
      });
    }

    if (parsed.examId) {
      const owned = await Exam.findById(parsed.examId);

      if (!owned) {
        return res.status(404).json({
          success: false,
          message: "Exam not found.",
        });
      }

      if (req.user.role === "instructor" && owned.createdBy.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource.",
        });
      }
    }

    const scopedExams = await Exam.find(buildExamScopeQuery(req.user, parsed)).sort({
      examDate: 1,
      title: 1,
    });
    const examIds = scopedExams.map((exam) => exam._id);

    const batchForHeadcount = parsed.batch
      || (parsed.examId && scopedExams[0] ? scopedExams[0].batch : "");

    let totalStudents = 0;

    if (batchForHeadcount) {
      totalStudents = await User.countDocuments({
        role: "student",
        batch: batchForHeadcount,
      });
    } else {
      const batches = [...new Set(scopedExams.map((exam) => exam.batch).filter(Boolean))];
      if (batches.length > 0) {
        totalStudents = await User.countDocuments({
          role: "student",
          batch: { $in: batches },
        });
      }
    }

    if (examIds.length === 0) {
      return res.status(200).json({
        success: true,
        classStats: emptyClassStats(totalStudents),
        subjects: [],
        exams: [],
        students: [],
        examResults: [],
      });
    }

    // Aggregate finalized attempts only. Each document is one student-exam result.
    const [classGroup] = await ExamAttempt.aggregate([
      {
        $match: {
          ...finalizedAttemptMatch,
          exam: { $in: examIds },
        },
      },
      {
        $group: {
          _id: null,
          students: { $addToSet: "$student" },
          classAverage: { $avg: "$percentage" },
          highestScore: { $max: "$percentage" },
          lowestScore: { $min: "$percentage" },
          passed: {
            $sum: { $cond: [{ $eq: ["$resultStatus", "Passed"] }, 1, 0] },
          },
          failed: {
            $sum: { $cond: [{ $eq: ["$resultStatus", "Failed"] }, 1, 0] },
          },
          resultCount: { $sum: 1 },
        },
      },
    ]);

    const passed = classGroup ? classGroup.passed : 0;
    const failed = classGroup ? classGroup.failed : 0;
    const rates = toPassRates(passed, failed);

    const classStats = classGroup
      ? {
          totalStudents,
          studentsAttempted: (classGroup.students || []).length,
          classAverage: roundOne(classGroup.classAverage),
          highestScore: roundOne(classGroup.highestScore),
          lowestScore: roundOne(classGroup.lowestScore),
          passed,
          failed,
          passPercentage: rates.passPercentage,
          failPercentage: rates.failPercentage,
          resultCount: classGroup.resultCount,
        }
      : emptyClassStats(totalStudents);

    const subjectRows = await ExamAttempt.aggregate([
      {
        $match: {
          ...finalizedAttemptMatch,
          exam: { $in: examIds },
        },
      },
      {
        $lookup: {
          from: "exams",
          localField: "exam",
          foreignField: "_id",
          as: "examDoc",
        },
      },
      { $unwind: "$examDoc" },
      {
        $group: {
          _id: "$examDoc.subject",
          examIds: { $addToSet: "$exam" },
          students: { $addToSet: "$student" },
          averagePercentage: { $avg: "$percentage" },
          highestScore: { $max: "$percentage" },
          lowestScore: { $min: "$percentage" },
          passed: {
            $sum: { $cond: [{ $eq: ["$resultStatus", "Passed"] }, 1, 0] },
          },
          resultCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const subjectStatsByName = new Map(
      subjectRows.map((row) => [row._id, row])
    );
    const examCountBySubject = new Map();

    scopedExams.forEach((exam) => {
      examCountBySubject.set(
        exam.subject,
        (examCountBySubject.get(exam.subject) || 0) + 1
      );
    });

    const subjects = [...examCountBySubject.keys()]
      .sort()
      .map((subject) => {
        const row = subjectStatsByName.get(subject);
        const subjectRates = toPassRates(row ? row.passed : 0, row ? row.resultCount - row.passed : 0);

        return {
          subject,
          examCount: examCountBySubject.get(subject) || 0,
          studentsEvaluated: row ? (row.students || []).length : 0,
          averagePercentage: row ? roundOne(row.averagePercentage) : 0,
          highestScore: row ? roundOne(row.highestScore) : 0,
          lowestScore: row ? roundOne(row.lowestScore) : 0,
          passPercentage: subjectRates.passPercentage,
        };
      });

    const examRows = await ExamAttempt.aggregate([
      {
        $match: {
          ...finalizedAttemptMatch,
          exam: { $in: examIds },
        },
      },
      {
        $group: {
          _id: "$exam",
          studentsAttempted: { $sum: 1 },
          averagePercentage: { $avg: "$percentage" },
          highestScore: { $max: "$percentage" },
          lowestScore: { $min: "$percentage" },
          passed: {
            $sum: { $cond: [{ $eq: ["$resultStatus", "Passed"] }, 1, 0] },
          },
          failed: {
            $sum: { $cond: [{ $eq: ["$resultStatus", "Failed"] }, 1, 0] },
          },
        },
      },
    ]);

    const examStatsById = new Map(
      examRows.map((row) => [row._id.toString(), row])
    );

    const exams = scopedExams.map((exam) => {
      const row = examStatsById.get(exam._id.toString());
      const examRates = toPassRates(row ? row.passed : 0, row ? row.failed : 0);

      return {
        id: exam._id.toString(),
        title: exam.title,
        subject: exam.subject,
        batch: exam.batch,
        examDate: exam.examDate,
        studentsAttempted: row ? row.studentsAttempted : 0,
        averagePercentage: row ? roundOne(row.averagePercentage) : 0,
        highestScore: row ? roundOne(row.highestScore) : 0,
        lowestScore: row ? roundOne(row.lowestScore) : 0,
        passed: row ? row.passed : 0,
        failed: row ? row.failed : 0,
        passPercentage: examRates.passPercentage,
      };
    });

    const studentRows = await ExamAttempt.aggregate([
      {
        $match: {
          ...finalizedAttemptMatch,
          exam: { $in: examIds },
        },
      },
      {
        $group: {
          _id: "$student",
          averagePercentage: { $avg: "$percentage" },
          passed: {
            $sum: { $cond: [{ $eq: ["$resultStatus", "Passed"] }, 1, 0] },
          },
          failed: {
            $sum: { $cond: [{ $eq: ["$resultStatus", "Failed"] }, 1, 0] },
          },
          attempted: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "student",
        },
      },
      { $unwind: "$student" },
      { $sort: { "student.name": 1 } },
    ]);

    const students = studentRows.map((row) => ({
      id: row._id.toString(),
      name: row.student.name,
      email: row.student.email,
      batch: row.student.batch || "",
      attempted: row.attempted,
      averagePercentage: roundOne(row.averagePercentage),
      passed: row.passed,
      failed: row.failed,
    }));

    let examResults = [];

    if (parsed.examId) {
      const examAttempts = await ExamAttempt.find({
        ...finalizedAttemptMatch,
        exam: parsed.examId,
      })
        .populate("student", "name email")
        .sort({ percentage: -1 });

      examResults = examAttempts.map((attempt) => ({
        studentId: attempt.student ? attempt.student._id.toString() : "",
        studentName: attempt.student ? attempt.student.name : "Unknown",
        studentEmail: attempt.student ? attempt.student.email : "",
        obtainedMarks: attempt.obtainedMarks || 0,
        totalMarks: attempt.totalMarks || 0,
        percentage: attempt.percentage || 0,
        status: attempt.resultStatus,
      }));
    }

    return res.status(200).json({
      success: true,
      classStats,
      subjects,
      exams,
      students,
      examResults,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = {
  getAnalyticsOptions,
  getMyAnalytics,
  getStudentAnalytics,
  getOverviewAnalytics,
};
