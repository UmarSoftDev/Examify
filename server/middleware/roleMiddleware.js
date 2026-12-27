/**
 * Restrict a route to one or more roles.
 * Example: authorizeRoles("admin")
 * Example: authorizeRoles("instructor", "admin")
 *
 * Must run AFTER protect(), because it reads req.user.role.
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please log in.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
};

module.exports = { authorizeRoles };
