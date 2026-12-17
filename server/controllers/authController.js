const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER USER
exports.registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      skills,
      education,
      experience,
      companyName,
      location,
      industry,
    } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !phone?.trim()
    ) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    const normalizedPhone = phone.trim();

    if (!/^\+?[0-9]{7,15}$/.test(normalizedPhone)) {
      return res.status(400).json({
        message: "Please enter a valid phone number",
      });
    }

    const userRole = role || "candidate";

    if (!["candidate", "company"].includes(userRole)) {
      return res.status(400).json({
        message: "Invalid user role",
      });
    }

    if (userRole === "company" && !companyName?.trim()) {
      return res.status(400).json({
        message: "Company name is required",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: normalizedPhone,
      role: userRole,
      skills: Array.isArray(skills) ? skills : [],
      education: education || "",
      experience: experience || "Fresher",
      companyName: companyName?.trim() || "",
      location: location?.trim() || "",
      industry: industry?.trim() || "",
    });

    return res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        location: user.location,
        industry: user.industry,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    console.error("Registration Error:", error.message);

    return res.status(500).json({
      message: "Registration failed. Please try again.",
    });
  }
};

// LOGIN USER
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message:
          "Your account has been blocked. Please contact the administrator.",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        location: user.location,
        industry: user.industry,
        phone: user.phone,
        skills: user.skills,
        education: user.education,
        experience: user.experience,
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      message: "Login failed. Please try again.",
    });
  }
};

// UPDATE CANDIDATE PROFILE
exports.updateCandidateProfile = async (req, res) => {
  try {
    if (req.user.role !== "candidate") {
      return res.status(403).json({
        message: "Only candidates can update their profiles.",
      });
    }

    const { phone, skills, education, experience } = req.body;

    const updates = {};

    if (phone !== undefined) {
      if (
        typeof phone !== "string" ||
        !/^\+?[0-9]{7,15}$/.test(phone.trim())
      ) {
        return res.status(400).json({
          message: "Please enter a valid phone number.",
        });
      }

      updates.phone = phone.trim();
    }

    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        return res.status(400).json({
          message: "Skills must be provided as a list.",
        });
      }

      updates.skills = skills
        .filter((skill) => typeof skill === "string")
        .map((skill) => skill.trim())
        .filter(Boolean);
    }

    if (education !== undefined) {
      if (typeof education !== "string") {
        return res.status(400).json({
          message: "Education must be text.",
        });
      }

      updates.education = education.trim();
    }

    if (experience !== undefined) {
      if (typeof experience !== "string") {
        return res.status(400).json({
          message: "Experience must be text.",
        });
      }

      updates.experience = experience.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Please provide at least one profile field to update.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Candidate not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        skills: user.skills,
        education: user.education,
        experience: user.experience,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Profile Update Error:", error.message);

    return res.status(500).json({
      message: "Unable to update profile.",
    });
  }
};
// UPDATE CANDIDATE PROFILE
exports.updateCandidateProfile = async (req, res) => {
  try {
    const { phone, education, experience, skills } = req.body;

    if (!phone || !phone.trim()) {
      return res.status(400).json({
        message: "Phone number is required.",
      });
    }

    if (!/^\+?[0-9]{7,15}$/.test(phone.trim())) {
      return res.status(400).json({
        message: "Please enter a valid phone number.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (user.role !== "candidate") {
      return res.status(403).json({
        message: "Only candidates can update this profile.",
      });
    }

    user.phone = phone.trim();
    user.education = education?.trim() || "";
    user.experience = experience?.trim() || "Fresher";

    user.skills = Array.isArray(skills)
      ? skills
      : typeof skills === "string"
        ? skills.split(",").map((skill) => skill.trim()).filter(Boolean)
        : [];

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        education: user.education,
        experience: user.experience,
        skills: user.skills,
      },
    });
  } catch (error) {
    console.error("Profile Update Error:", error.message);

    return res.status(500).json({
      message: "Unable to update profile.",
    });
  }
};