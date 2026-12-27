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
 * Cookie options for local HTTP development.
 * httpOnly: JavaScript on the page cannot read the token.
 * secure: false in development so cookies work on http://localhost.
 * sameSite: "lax" works for Vite proxy and same-site localhost ports.
 */
const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE_MS,
  };
};

const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, getCookieOptions());
};

const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
};

module.exports = {
  COOKIE_NAME,
  createJwt,
  setAuthCookie,
  clearAuthCookie,
};
