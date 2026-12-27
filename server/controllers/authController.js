const User = require("../models/User");
const { isValidEmail } = require("../utils/validate");
const { isValidBatch } = require("../utils/batches");
const {
  createJwt,
  setAuthCookie,
  clearAuthCookie,
} = require("../utils/generateToken");

const ALLOWED_SIGNUP_ROLES = ["student", "instructor"];

const toSafeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || "",
  batch: user.batch || "",
});

/**
 * POST /api/auth/signup
 * Public registration for instructor and student only.
 * Admin cannot be created here — use the seed script.
 */
const signup = async (req, res) => {
  try {
    const name = req.body.name ? String(req.body.name).trim() : "";
    const email = req.body.email ? String(req.body.email).trim().toLowerCase() : "";
    const phone = req.body.phone ? String(req.body.phone).trim() : "";
    const password = req.body.password ? String(req.body.password) : "";
    const role = req.body.role ? String(req.body.role).trim().toLowerCase() : "";
    const batch = req.body.batch ? String(req.body.batch).trim() : "";

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email.",
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    if (role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Admin accounts cannot be created through signup.",
      });
    }

    if (!ALLOWED_SIGNUP_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid signup role.",
      });
    }

    if (role === "student") {
      if (!batch || !isValidBatch(batch)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid student batch.",
        });
      }
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Password is hashed by the User model pre-save hook (bcryptjs)
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      batch: role === "student" ? batch : "",
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: toSafeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

/**
 * POST /api/auth/login
 * Verify email + password, then set an HTTP-only JWT cookie.
 */
const login = async (req, res) => {
  try {
    const email = req.body.email ? String(req.body.email).trim().toLowerCase() : "";
    const password = req.body.password ? String(req.body.password) : "";

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Must explicitly select password because the schema uses select: false
    const user = await User.findOne({ email }).select("+password");

   

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = createJwt(user);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: toSafeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

/**
 * POST /api/auth/logout
 * Clear the authentication cookie.
 */
const logout = (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

/**
 * GET /api/auth/me
 * Return the currently authenticated user (protect middleware already ran).
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: toSafeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

/**
 * PUT /api/auth/profile
 * Update name, phone, and email. Role cannot be changed here.
 */
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const name = req.body.name !== undefined ? String(req.body.name).trim() : user.name;
    const phone =
      req.body.phone !== undefined ? String(req.body.phone).trim() : user.phone;
    const email =
      req.body.email !== undefined
        ? String(req.body.email).trim().toLowerCase()
        : user.email;
    const batch =
      req.body.batch !== undefined ? String(req.body.batch).trim() : user.batch || "";

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: "This email is already in use.",
        });
      }
    }

    if (user.role === "student") {
      if (!batch || !isValidBatch(batch)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid student batch.",
        });
      }
      user.batch = batch;
    }

    user.name = name;
    user.phone = phone;
    user.email = email;
    // Intentionally ignore req.body.role so users cannot escalate privileges

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: toSafeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "This email is already in use.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

module.exports = {
  signup,
  login,
  logout,
  getMe,
  updateProfile,
};
