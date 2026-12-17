const Job = require("../models/Job");
const User = require("../models/User");

// CREATE JOB
exports.createJob = async (req, res) => {
  try {
    console.log("Received job data:", req.body);
    console.log("Logged-in user:", req.user);

    const {
      title,
      description,
      location,
      salary,
      jobType,
      requiredSkills,
      experience,
    } = req.body;

    // Verify logged-in company
    const company = await User.findById(req.user.id);

    if (!company || company.role !== "company") {
      return res.status(403).json({
        message: "Company account not found.",
      });
    }

    if (!company.companyName) {
      return res.status(400).json({
        message: "Company name is missing. Please update your company profile.",
      });
    }

    // Validate required fields
    if (
      !title?.trim() ||
      !description?.trim() ||
      !location?.trim() ||
      !salary?.trim()
    ) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    // Create job
    const job = await Job.create({
      title: title.trim(),
      description: description.trim(),
      company: company._id,
      companyName: company.companyName,
      location: location.trim(),
      salary: salary.trim(),
      jobType: jobType || "Full Time",
      requiredSkills: Array.isArray(requiredSkills)
        ? requiredSkills
        : [],
      experience: experience || "Fresher",
    });

    return res.status(201).json({
      message: "Job posted successfully!",
      job,
    });

  } catch (error) {
    console.error("Create Job Error:", error);

    return res.status(500).json({
      message: "Failed to create job",
      error: error.message,
    });
  }
};


// GET ALL JOBS
exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("company", "name email companyName")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: jobs.length,
      jobs,
    });

  } catch (error) {
    console.error("Fetch Jobs Error:", error);

    return res.status(500).json({
      message: "Failed to fetch jobs",
      error: error.message,
    });
  }
};


// GET SINGLE JOB
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("company", "name email companyName");

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    return res.status(200).json(job);

  } catch (error) {
    console.error("Fetch Single Job Error:", error);

    return res.status(500).json({
      message: "Failed to fetch job",
      error: error.message,
    });
  }
};


// UPDATE JOB
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // Verify job ownership
    if (job.company.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to update this job",
      });
    }

    // Only allow these fields to be updated
    const allowedFields = [
      "title",
      "description",
      "location",
      "salary",
      "jobType",
      "requiredSkills",
      "experience",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    return res.status(200).json({
      message: "Job updated successfully",
      job,
    });

  } catch (error) {
    console.error("Update Job Error:", error);

    return res.status(500).json({
      message: "Failed to update job",
      error: error.message,
    });
  }
};


// DELETE JOB
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // Verify job ownership
    if (job.company.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to delete this job",
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "Job deleted successfully",
    });

  } catch (error) {
    console.error("Delete Job Error:", error);

    return res.status(500).json({
      message: "Failed to delete job",
      error: error.message,
    });
  }
};