export const QUESTION_TYPES = [
  { value: "multiple-choice", label: "Multiple Choice" },
  { value: "true-false", label: "True / False" },
  { value: "short-answer", label: "Short Answer" },
];

export const DIFFICULTIES = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

export const SUBJECTS = [
  "Database Systems",
  "Operating Systems",
  "Computer Networks",
  "Web Engineering",
  "Programming",
];

export const formatQuestionType = (type) => {
  const match = QUESTION_TYPES.find((item) => item.value === type);
  return match ? match.label : type;
};

export const formatDifficulty = (difficulty) => {
  if (!difficulty) {
    return "";
  }
  return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
};
