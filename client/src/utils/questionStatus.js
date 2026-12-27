export const getQuestionStatus = (answerValue, markedForReview) => {
  const answered = Boolean(String(answerValue || "").trim());

  if (answered && markedForReview) {
    return "answered-review";
  }

  if (markedForReview) {
    return "review";
  }

  if (answered) {
    return "answered";
  }

  return "unanswered";
};

export const STATUS_LABELS = {
  unanswered: "Not Answered",
  answered: "Answered",
  review: "Marked for Review",
  "answered-review": "Answered and Marked for Review",
};

export const formatRemainingTime = (totalSeconds) => {
  const safe = Math.max(0, Number(totalSeconds) || 0);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const pad = (value) => String(value).padStart(2, "0");

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(minutes)}:${pad(seconds)}`;
};
