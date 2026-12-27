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

export const getQuestionsRequest = async () => {
  const response = await fetch(`${API_URL}/api/questions`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const getQuestionByIdRequest = async (id) => {
  const response = await fetch(`${API_URL}/api/questions/${id}`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const createQuestionRequest = async (payload) => {
  const response = await fetch("${API_URL}/api/questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
};

export const updateQuestionRequest = async ({ id, payload }) => {
  const response = await fetch(`${API_URL}/api/questions/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
};

export const deleteQuestionRequest = async (id) => {
  const response = await fetch(`${API_URL}/api/questions/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  return parseResponse(response);
};
