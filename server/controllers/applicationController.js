const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");
const path = require("path");
const transporter = require("../config/emailConfig");

// APPLY FOR A JOB
exports.applyForJob = async (req, res) => {
  try {
    const { coverLetter } = req.body;
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload your resume in PDF format.",
      });
    }

    const resume = `/uploads/resumes/${req.file.filename}`;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        message: "Job not found. Please check the job ID.",
      });
    }

    if (job.status && job.status.toLowerCase() !== "open") {
      return res.status(400).json({
        message: "This job is no longer accepting applications.",
      });
    }

    const existingApplication = await Application.findOne({
      job: job._id,
      candidate: req.user.id,
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied for this job.",
      });
    }

    const application = await Application.create({
      job: job._id,
      candidate: req.user.id,
      company: job.company,
      resume,
      coverLetter: coverLetter || "",
    });

    await Job.findByIdAndUpdate(job._id, {
      $addToSet: { applicants: req.user.id },
    });

    return res.status(201).json({
      success: true,
      message: "Job application submitted successfully!",
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "You have already applied for this job.",
      });
    }

    return res.status(500).json({
      message: "Application failed.",
      error: error.message,
    });
  }
};

// GET MY APPLICATIONS
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      candidate: req.user.id,
    })
      .populate("job")
      .populate("company", "name companyName")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch applications.",
      error: error.message,
    });
  }
};

// GET APPLICATIONS RECEIVED BY COMPANY
exports.getCompanyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      company: req.user.id,
    })
      .populate("job", "title location")
      .populate(
        "candidate",
        "name email phone skills education experience"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch company applications.",
      error: error.message,
    });
  }
};

// UPDATE APPLICATION STATUS + SEND EMAIL
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Applied",
      "Shortlisted",
      "Interview",
      "Selected",
      "Rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status.",
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      company: req.user.id,
    }).populate("candidate", "name email");

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    application.status = status;
    await application.save();

    // Send email notification
    try {
      if (application.candidate?.email) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: application.candidate.email,
          subject: "Job Application Status Update - JobConnect",
          text: `Hello ${application.candidate.name || "Candidate"},

Your application status has been updated to: ${status}.

Please log in to JobConnect to view your application details.

Thank you,
JobConnect Team`,
        });
      }
    } catch (emailError) {
      console.error("Email notification failed:", emailError.message);
    }

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully!",
      application,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update application status.",
      error: error.message,
    });
  }
};

// SCHEDULE OR RESCHEDULE INTERVIEW + SEND EMAIL
exports.scheduleInterview = async (req, res) => {
  try {
    const {
      date,
      time,
      location,
      meetingLink,
      notes,
    } = req.body;

    const applicationId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID.",
      });
    }

    if (!date || !time) {
      return res.status(400).json({
        message: "Interview date and time are required.",
      });
    }

    const interviewDate = new Date(`${date}T00:00:00`);

    if (isNaN(interviewDate.getTime())) {
      return res.status(400).json({
        message: "Please provide a valid interview date.",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (interviewDate < today) {
      return res.status(400).json({
        message: "Interview date cannot be in the past.",
      });
    }

    const application = await Application.findOne({
      _id: applicationId,
      company: req.user.id,
    })
      .populate("candidate", "name email")
      .populate("job", "title");

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    // Save interview details
    application.interview = {
      date: interviewDate,
      time,
      location: location || "",
      meetingLink: meetingLink || "",
      notes: notes || "",
    };

    // Update application status
    application.status = "Interview";

    await application.save();

    // Send interview invitation or rescheduling email
    try {
      if (application.candidate?.email) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: application.candidate.email,
          subject: "Interview Scheduled / Updated - JobConnect",
          text: `Hello ${application.candidate.name || "Candidate"},

Your interview details have been scheduled or updated.

Job Position: ${application.job?.title || "Job Position"}
Interview Date: ${date}
Interview Time: ${time}
Location: ${location || "Not specified"}
Meeting Link: ${meetingLink || "Not provided"}

Additional Notes:
${notes || "No additional notes."}

Please be available at the scheduled time.

Thank you,
JobConnect Team`,
        });
      }
    } catch (emailError) {
      console.error(
        "Interview email notification failed:",
        emailError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: "Interview scheduled or rescheduled successfully!",
      application,
    });
  } catch (error) {
    console.error("Interview scheduling error:", error);

    return res.status(500).json({
      message: "Unable to schedule interview.",
      error: error.message,
    });
  }
};

// CANCEL SCHEDULED INTERVIEW + SEND EMAIL
exports.cancelInterview = async (req, res) => {
  try {
    const applicationId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID.",
      });
    }

    const application = await Application.findOne({
      _id: applicationId,
      company: req.user.id,
    })
      .populate("candidate", "name email")
      .populate("job", "title");

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    if (!application.interview?.date) {
      return res.status(400).json({
        message: "No scheduled interview found.",
      });
    }

    // Clear interview details
    application.interview = {
      date: null,
      time: "",
      location: "",
      meetingLink: "",
      notes: "",
    };

    // Reset application status
    application.status = "Shortlisted";

    await application.save();

    // Send cancellation email
    try {
      if (application.candidate?.email) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: application.candidate.email,
          subject: "Interview Cancelled - JobConnect",
          text: `Hello ${application.candidate.name || "Candidate"},

Your scheduled interview for ${
            application.job?.title || "the job position"
          } has been cancelled by the company.

Please log in to JobConnect for further updates.

Thank you,
JobConnect Team`,
        });
      }
    } catch (emailError) {
      console.error(
        "Cancellation email failed:",
        emailError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: "Interview cancelled successfully!",
      application,
    });
  } catch (error) {
    console.error("Interview cancellation error:", error);

    return res.status(500).json({
      message: "Unable to cancel interview.",
      error: error.message,
    });
  }
};

// DOWNLOAD CANDIDATE RESUME
exports.downloadResume = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      company: req.user.id,
    });

    if (!application || !application.resume) {
      return res.status(404).json({
        message: "Resume not found.",
      });
    }

    const resume = application.resume.trim();

    // Handle Google Drive resume links
    if (resume.includes("drive.google.com")) {
      let fileId = null;

      const fileMatch = resume.match(/\/file\/d\/([^/]+)/);
      const idMatch = resume.match(/[?&]id=([^&]+)/);

      if (fileMatch) {
        fileId = fileMatch[1];
      } else if (idMatch) {
        fileId = idMatch[1];
      }

      if (!fileId) {
        return res.status(400).json({
          message: "Invalid Google Drive resume link.",
        });
      }

      return res.status(200).json({
        success: true,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      });
    }

    // Handle locally uploaded resumes
    const resumePath = path.join(
      __dirname,
      "..",
      resume.replace(/^[/\\]+/, "")
    );

    return res.download(
      resumePath,
      "Candidate-Resume.pdf",
      (error) => {
        if (error && !res.headersSent) {
          console.error("Resume download error:", error);

          return res.status(500).json({
            message: "Unable to download resume.",
          });
        }
      }
    );
  } catch (error) {
    console.error("Resume download error:", error);

    return res.status(500).json({
      message: "Unable to download resume.",
      error: error.message,
    });
  }
};