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

export const signupRequest = async ({ name, email, phone, password, role, batch }) => {
  const response = await fetch(`${API_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ name, email, phone, password, role, batch }),
  });

  return parseResponse(response);
};

export const loginRequest = async ({ email, password }) => {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });

  return parseResponse(response);
};

export const logoutRequest = async () => {
  const response = await fetch(`${API_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  return parseResponse(response);
};

export const getCurrentUserRequest = async () => {
  const response = await fetch(`${API_URL}/api/auth/me`, {
    credentials: "include",
  });

  if (response.status === 401) {
    return { success: false, user: null };
  }

  return parseResponse(response);
};

export const updateProfileRequest = async (payload) => {
  const response = await fetch(`${API_URL}/api/auth/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
};

export const getRoleDashboardRequest = async (role) => {
  const response = await fetch(`${API_URL}/api/${role}/dashboard`, {
    credentials: "include",
  });

  return parseResponse(response);
};
