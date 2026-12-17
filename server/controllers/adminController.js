const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");

// GET ADMIN DASHBOARD STATISTICS
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCandidates,
      totalCompanies,
      totalJobs,
      totalApplications,
      openJobs,
      closedJobs,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "candidate" }),
      User.countDocuments({ role: "company" }),
      Job.countDocuments(),
      Application.countDocuments(),
      Job.countDocuments({ status: "Open" }),
      Job.countDocuments({ status: "Closed" }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCandidates,
        totalCompanies,
        totalJobs,
        totalApplications,
        openJobs,
        closedJobs,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch admin dashboard statistics.",
    });
  }
};
// GET ALL USERS
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch users.",
    });
  }
};
// BLOCK / UNBLOCK USER
exports.updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const { id } = req.params;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "Please provide a valid user status.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot be blocked.",
      });
    }

    user.isActive = isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: isActive
        ? "User unblocked successfully."
        : "User blocked successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update user status.",
    });
  }
};