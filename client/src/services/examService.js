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

export const getExamsRequest = async () => {
  const response = await fetch(`${API_URL}/api/exams`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const getExamByIdRequest = async (id) => {
  const response = await fetch(`${API_URL}/api/exams/${id}`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const createExamRequest = async (payload) => {
  const response = await fetch(`${API_URL}/api/exams`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
};

export const updateExamRequest = async ({ id, payload }) => {
  const response = await fetch(`${API_URL}/api/exams/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
};

export const deleteExamRequest = async (id) => {
  const response = await fetch(`${API_URL}/api/exams/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  return parseResponse(response);
};
