const jwt = require("jsonwebtoken");

const COOKIE_NAME = "token";
const TOKEN_EXPIRES_IN = "7d";
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Create a JWT that contains only userId and role.
 * Do not put the password or other sensitive data in the token.
 */
const createJwt = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set in the environment.");
  }

  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_EXPIRES_IN }
  );
};

/**
 * Cookie options.
 * Local HTTP uses SameSite=Lax and Secure=false so the Vite proxy can store the cookie.
 * Production frontend and API are on different sites, so the cookie must be
 * SameSite=None, Secure, and Partitioned or the browser will not send it.
 */
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    partitioned: isProduction,
    path: "/",
    maxAge: COOKIE_MAX_AGE_MS,
  };
};

const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, getCookieOptions());
};

const clearAuthCookie = (res) => {
  const { maxAge, ...options } = getCookieOptions();
  res.clearCookie(COOKIE_NAME, options);
};

module.exports = {
  COOKIE_NAME,
  createJwt,
  setAuthCookie,
  clearAuthCookie,
};
