const express = require("express");
const router = express.Router();

const {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
} = require("../controllers/jobController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Get all jobs
router.get("/", getAllJobs);

// Get single job
router.get("/:id", getJobById);

// Create job (Company only)
router.post("/", protect, authorize("company"), createJob);

// Update job (Company only)
router.put("/:id", protect, authorize("company"), updateJob);

// Delete job (Company only)
router.delete("/:id", protect, authorize("company"), deleteJob);

module.exports = router;