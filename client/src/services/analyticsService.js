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

const toQuery = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  const text = params.toString();
  return text ? `?${text}` : "";
};

export const getAnalyticsOptionsRequest = async () => {
  const response = await fetch(`${API_URL}/api/analytics/options`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const getMyAnalyticsRequest = async (filters = {}) => {
  const response = await fetch(`${API_URL}/api/analytics/me${toQuery(filters)}`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const getOverviewAnalyticsRequest = async (filters = {}) => {
  const response = await fetch(`${API_URL}/api/analytics/overview${toQuery(filters)}`, {
    credentials: "include",
  });

  return parseResponse(response);
};

export const getStudentAnalyticsRequest = async (studentId, filters = {}) => {
  const response = await fetch(
    `${API_URL}/api/analytics/students/${studentId}${toQuery(filters)}`,
    { credentials: "include" }
  );

  return parseResponse(response);
};
