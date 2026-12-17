const express = require("express");
const router = express.Router();

const uploadResume = require("../middleware/uploadResume");
const { protect, authorize } = require("../middleware/authMiddleware");

const {
  applyForJob,
  getMyApplications,
  getCompanyApplications,
  updateApplicationStatus,
  downloadResume,
  scheduleInterview,
  cancelInterview,
} = require("../controllers/applicationController");

// Test route
router.get("/test", (req, res) => {
  res.status(200).json({
    message: "Application routes are working!",
  });
});

// Candidate routes
router.post(
  "/:jobId",
  protect,
  authorize("candidate"),
  uploadResume.single("resume"),
  applyForJob
);

router.get(
  "/my-applications",
  protect,
  authorize("candidate"),
  getMyApplications
);

// Company routes
router.get(
  "/company-applications",
  protect,
  authorize("company"),
  getCompanyApplications
);

// Download candidate resume
router.get(
  "/:id/download-resume",
  protect,
  authorize("company"),
  downloadResume
);

// Schedule interview
router.post(
  "/:id/schedule-interview",
  protect,
  authorize("company"),
  scheduleInterview
);

// Reschedule interview
router.patch(
  "/:id/reschedule-interview",
  protect,
  authorize("company"),
  scheduleInterview
);

// Cancel interview
router.patch(
  "/:id/cancel-interview",
  protect,
  authorize("company"),
  cancelInterview
);

// Update application status
router.patch(
  "/:id/status",
  protect,
  authorize("company"),
  updateApplicationStatus
);

module.exports = router;