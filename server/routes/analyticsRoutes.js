const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const {
  getAnalyticsOptions,
  getMyAnalytics,
  getStudentAnalytics,
  getOverviewAnalytics,
} = require("../controllers/analyticsController");

const router = express.Router();

router.use(protect);

router.get("/options", authorizeRoles("admin", "instructor", "student"), getAnalyticsOptions);
router.get("/me", authorizeRoles("student"), getMyAnalytics);
router.get(
  "/overview",
  authorizeRoles("admin", "instructor"),
  getOverviewAnalytics
);
router.get(
  "/students/:studentId",
  authorizeRoles("admin", "instructor"),
  getStudentAnalytics
);

module.exports = router;
