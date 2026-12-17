const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
  updateCandidateProfile,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Register API
router.post("/register", registerUser);

// Login API
router.post("/login", loginUser);

// Update Candidate Profile API
router.put("/profile", protect, updateCandidateProfile);

module.exports = router;