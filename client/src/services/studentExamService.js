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

export const getStudentExamsRequest = async () => {
  const response = await fetch(`${API_URL}/api/student/exams`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const getStudentExamRequest = async (id) => {
  const response = await fetch(`${API_URL}/api/student/exams/${id}`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const startStudentExamRequest = async (id) => {
  const response = await fetch(`${API_URL}/api/student/exams/${id}/start`, {
    method: "POST",
    credentials: "include",
  });

  return parseResponse(response);
};

export const getStudentAttemptRequest = async (id) => {
  const response = await fetch(`${API_URL}/api/student/exams/${id}/attempt`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const saveStudentAnswerRequest = async ({ examId, questionId, answer, markedForReview }) => {
  const response = await fetch(`${API_URL}/api/student/exams/${examId}/answers`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ questionId, answer, markedForReview }),
  });

  return parseResponse(response);
};

export const submitStudentExamRequest = async ({ examId, autoSubmit = false }) => {
  const response = await fetch(`${API_URL}/api/student/exams/${examId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ autoSubmit }),
  });

  return parseResponse(response);
};
