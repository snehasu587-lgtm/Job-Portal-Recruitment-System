console.log("ADMIN ROUTES FILE LOADED");
const express = require("express");
const router = express.Router();
router.get("/test", (req, res) => {
  res.json({ message: "Admin routes are working!" });
});

const {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

// Admin dashboard statistics
router.get(
  "/dashboard-stats",
  protect,
  authorize("admin"),
  getDashboardStats
);
// Get all users (Admin only)
router.get(
  "/users",
  protect,
  authorize("admin"),
  getAllUsers
);
// Block or Unblock User (Admin only)
router.patch(
  "/users/:id/status",
  protect,
  authorize("admin"),
  updateUserStatus
);
module.exports = router;