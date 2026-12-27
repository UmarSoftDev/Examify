const configuredUrl = import.meta.env.VITE_API_URL || "https://examify-tv6l.onrender.com";

export const API_URL = configuredUrl.replace(/\/$/, "");
