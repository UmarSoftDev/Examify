const API_URL = "https://examify-tv6l.onrender.com";


const parseResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    throw error;
  }

  return data;
};

export const getStudentResultRequest = async (examId) => {
  const response = await fetch(`${API_URL}/api/student/exams/${examId}/result`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const getGradeSheetRequest = async (examId) => {
  const response = await fetch(`${API_URL}/api/exams/${examId}/grade-sheet`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const getAttemptEvaluationRequest = async (examId, attemptId) => {
  const response = await fetch(`${API_URL}/api/exams/${examId}/attempts/${attemptId}`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const evaluateShortAnswerRequest = async ({ examId, attemptId, questionId, marksAwarded }) => {
  const response = await fetch(`${API_URL}/api/exams/${examId}/attempts/${attemptId}/evaluate`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ questionId, marksAwarded }),
  });

  return parseResponse(response);
};
