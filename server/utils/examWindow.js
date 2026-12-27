/**
 * Exam date is stored as a UTC calendar date. Start time is "HH:MM".
 * Together they form the official start. The exam ends after `duration` minutes.
 */
const getExamWindow = (exam) => {
  const date = new Date(exam.examDate);
  const [hoursRaw, minutesRaw] = String(exam.startTime || "00:00").split(":");
  const hours = Number(hoursRaw);
  const minutes = Number(minutesRaw);

  // Combine the stored calendar date with startTime in the server's local timezone
  // so the window matches the date/time the instructor entered in the form.
  const start = new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    Number.isNaN(hours) ? 0 : hours,
    Number.isNaN(minutes) ? 0 : minutes,
    0,
    0
  );

  const durationMs = Number(exam.duration) * 60 * 1000;
  const end = new Date(start.getTime() + durationMs);

  return { start, end };
};

const getRemainingSeconds = (exam, now = new Date()) => {
  const { end } = getExamWindow(exam);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
};

const getTimeStatus = (exam, now = new Date()) => {
  const { start, end } = getExamWindow(exam);

  if (now < start) {
    return {
      code: "upcoming",
      message: "This exam is not available yet. Please wait until the scheduled start time.",
    };
  }

  if (now >= end) {
    return {
      code: "ended",
      message: "This exam has already ended.",
    };
  }

  return {
    code: "available",
    message: "",
  };
};

module.exports = {
  getExamWindow,
  getRemainingSeconds,
  getTimeStatus,
};
