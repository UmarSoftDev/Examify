/**
 * Demo dashboard endpoints for Requirement 1.
 * They only prove that role middleware works — no exam features.
 */
const getAdminDashboard = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin dashboard data",
    role: req.user.role,
  });
};

const getInstructorDashboard = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Instructor dashboard data",
    role: req.user.role,
  });
};

const getStudentDashboard = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Student dashboard data",
    role: req.user.role,
  });
};

module.exports = {
  getAdminDashboard,
  getInstructorDashboard,
  getStudentDashboard,
};
