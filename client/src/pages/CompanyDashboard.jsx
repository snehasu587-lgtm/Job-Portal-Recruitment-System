import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  FaBriefcase,
  FaUsers,
  FaPlus,
  FaSignOutAlt,
  FaBuilding,
  FaEye,
  FaTimes,
  FaEnvelope,
  FaPhone,
  FaGraduationCap,
  FaCode,
  FaFileAlt,
  FaDownload,
  FaCalendarAlt,
} from "react-icons/fa";

const JOB_API = "http://https://jobconnect-backend-62w0.onrender.com/api/jobs";
const APPLICATION_API = "http://https://jobconnect-backend-62w0.onrender.com/api/applications";
const SERVER_URL = "http://https://jobconnect-backend-62w0.onrender.com";

function CompanyDashboard() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [jobFilter, setJobFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  // Interview states
  const [showInterviewForm, setShowInterviewForm] = useState(false);
  const [interviewApplication, setInterviewApplication] = useState(null);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  const [interviewData, setInterviewData] = useState({
    date: "",
    time: "",
    location: "",
    meetingLink: "",
    notes: "",
  });

  const [jobData, setJobData] = useState({
    title: "",
    description: "",
    companyName: "",
    location: "",
    salary: "",
    jobType: "Full Time",
    requiredSkills: "",
    experience: "Fresher",
  });

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch company jobs and applications
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [jobResponse, applicationResponse] = await Promise.all([
        axios.get(JOB_API, { headers }),
        axios.get(`${APPLICATION_API}/company-applications`, { headers }),
      ]);

      const companyId = user.id || user._id;

      const companyJobs = (jobResponse.data.jobs || []).filter(
        (job) =>
          String(job.company?._id || job.company) === String(companyId)
      );

      setJobs(companyJobs);

      const updatedApplications =
        applicationResponse.data.applications || [];

      setApplications(updatedApplications);

      return updatedApplications;
    } catch (err) {
      console.error("Company dashboard error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load company dashboard."
      );
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || user.role !== "company") {
      navigate("/login");
      return;
    }

    fetchDashboardData();
  }, []);

  // Handle job form input
  const handleChange = (e) => {
    setJobData({
      ...jobData,
      [e.target.name]: e.target.value,
    });
  };

  // Post a new job
  const handlePostJob = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      const payload = {
        ...jobData,
        requiredSkills: jobData.requiredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };

      const response = await axios.post(JOB_API, payload, { headers });

      setMessage(response.data.message || "Job posted successfully!");

      setJobData({
        title: "",
        description: "",
        companyName: user.companyName || user.name || "",
        location: "",
        salary: "",
        jobType: "Full Time",
        requiredSkills: "",
        experience: "Fresher",
      });

      setShowForm(false);
      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to post job."
      );
    }
  };

  // Update application status
  const handleStatusChange = async (applicationId, status) => {
    try {
      setError("");
      setMessage("");

      const response = await axios.patch(
        `${APPLICATION_API}/${applicationId}/status`,
        { status },
        { headers }
      );

      setMessage(
        response.data.message || "Application status updated."
      );

      const updatedApplications = await fetchDashboardData();

      const updatedApplication = updatedApplications.find(
        (item) => item._id === applicationId
      );

      if (updatedApplication) {
        setSelectedApplication((prev) =>
          prev?._id === applicationId ? updatedApplication : prev
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update application status."
      );
    }
  };

  // Open interview scheduling or rescheduling form
  const openInterviewForm = (application) => {
    setInterviewApplication(application);

    setInterviewData({
      date: application.interview?.date
        ? new Date(application.interview.date)
            .toISOString()
            .split("T")[0]
        : "",
      time: application.interview?.time || "",
      location: application.interview?.location || "",
      meetingLink: application.interview?.meetingLink || "",
      notes: application.interview?.notes || "",
    });

    setShowInterviewForm(true);
    setError("");
    setMessage("");
  };

  // Handle interview form input
  const handleInterviewChange = (e) => {
    setInterviewData({
      ...interviewData,
      [e.target.name]: e.target.value,
    });
  };

  // Schedule or reschedule interview
  const handleScheduleInterview = async (e) => {
    e.preventDefault();

    if (!interviewApplication) {
      setError("Please select a candidate.");
      return;
    }

    const isRescheduling = Boolean(
      interviewApplication.interview?.date
    );

    try {
      setInterviewLoading(true);
      setError("");
      setMessage("");

      const url = isRescheduling
        ? `${APPLICATION_API}/${interviewApplication._id}/reschedule-interview`
        : `${APPLICATION_API}/${interviewApplication._id}/schedule-interview`;

      const response = isRescheduling
        ? await axios.patch(url, interviewData, { headers })
        : await axios.post(url, interviewData, { headers });

      setMessage(
        response.data.message ||
          (isRescheduling
            ? "Interview rescheduled successfully!"
            : "Interview scheduled successfully!")
      );

      const applicationId = interviewApplication._id;

      setShowInterviewForm(false);
      setInterviewApplication(null);

      setInterviewData({
        date: "",
        time: "",
        location: "",
        meetingLink: "",
        notes: "",
      });

      const updatedApplications = await fetchDashboardData();

      const updatedApplication = updatedApplications.find(
        (item) => item._id === applicationId
      );

      if (updatedApplication) {
        setSelectedApplication((prev) =>
          prev?._id === applicationId ? updatedApplication : prev
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to schedule or reschedule interview."
      );
    } finally {
      setInterviewLoading(false);
    }
  };

  // Cancel scheduled interview
  const handleCancelInterview = async (application) => {
    if (!application?.interview?.date) {
      setError("No scheduled interview found.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this interview? The candidate will be notified by email."
    );

    if (!confirmed) return;

    try {
      setCancelLoading(true);
      setError("");
      setMessage("");

      const response = await axios.patch(
        `${APPLICATION_API}/${application._id}/cancel-interview`,
        {},
        { headers }
      );

      setMessage(
        response.data.message || "Interview cancelled successfully!"
      );

      const updatedApplications = await fetchDashboardData();

      const updatedApplication = updatedApplications.find(
        (item) => item._id === application._id
      );

      if (updatedApplication) {
        setSelectedApplication((prev) =>
          prev?._id === application._id ? updatedApplication : prev
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to cancel interview."
      );
    } finally {
      setCancelLoading(false);
    }
  };

  // Get resume URL
  const getResumeUrl = (resumePath) => {
    if (!resumePath) return "";

    if (
      resumePath.startsWith("http://") ||
      resumePath.startsWith("https://")
    ) {
      return resumePath;
    }

    return `${SERVER_URL}${resumePath.startsWith("/") ? "" : "/"}${resumePath}`;
  };

  // Download candidate resume
  const handleDownloadResume = async (applicationId) => {
    try {
      setError("");
      setMessage("");

      const application =
        applications.find((item) => item._id === applicationId) ||
        (selectedApplication?._id === applicationId
          ? selectedApplication
          : null);

      if (!application?.resume) {
        setError("Resume not found.");
        return;
      }

      const resumePath = application.resume;

      // Handle Google Drive resumes
      if (resumePath.includes("drive.google.com")) {
        const match = resumePath.match(/\/file\/d\/([^/]+)/);
        const fileId = match?.[1];

        if (!fileId) {
          window.open(
            resumePath,
            "_blank",
            "noopener,noreferrer"
          );
          setMessage("Opening Google Drive resume...");
          return;
        }

        const downloadUrl =
          `https://drive.google.com/uc?export=download&id=${fileId}`;

        window.open(
          downloadUrl,
          "_blank",
          "noopener,noreferrer"
        );

        setMessage("Opening resume download...");
        return;
      }

      // Download locally uploaded resume
      const response = await axios.get(
        `${APPLICATION_API}/${applicationId}/download-resume`,
        {
          headers,
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "Candidate-Resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      setMessage("Resume downloaded successfully!");
    } catch (err) {
      console.error("Resume download error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to download resume. Please try again."
      );
    }
  };

  // Delete a job
  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await axios.delete(`${JOB_API}/${jobId}`, { headers });

      setMessage("Job deleted successfully!");
      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete job."
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Close candidate details
  const closeCandidateDetails = () => {
    setSelectedApplication(null);
  };

  // Close interview form
  const closeInterviewForm = () => {
    setShowInterviewForm(false);
    setInterviewApplication(null);

    setInterviewData({
      date: "",
      time: "",
      location: "",
      meetingLink: "",
      notes: "",
    });
  };

  // Today's date for interview date validation
  const today = new Date();
  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <div className="container-fluid bg-light min-vh-100 p-0">
      {/* Navbar */}
      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <Link to="/" className="navbar-brand fw-bold fs-3">
          Job<span className="text-primary">Connect</span>
        </Link>

        <div className="d-flex align-items-center gap-3">
          <span className="text-muted">
            <FaBuilding className="me-2" />
            {user.companyName || user.name || "Company"}
          </span>

          <button
            className="btn btn-outline-danger"
            onClick={handleLogout}
          >
            <FaSignOutAlt className="me-2" />
            Logout
          </button>
        </div>
      </nav>

      <div className="container py-5">
        {/* Dashboard Heading */}
        <h2 className="fw-bold mb-2">
          Welcome, {user.companyName || user.name || "Company"}!
        </h2>

        <p className="text-muted mb-4">
          Manage your job openings and find the right candidates.
        </p>

        {error && <div className="alert alert-danger">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {/* Dashboard Statistics */}
        <div className="row g-4 mb-5">
          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4">
              <FaBriefcase className="text-primary fs-2 mb-3" />
              <h3>{jobs.length}</h3>
              <p className="text-muted mb-0">Your Job Postings</p>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card border-0 shadow-sm p-4">
              <FaUsers className="text-success fs-2 mb-3" />
              <h3>{applications.length}</h3>
              <p className="text-muted mb-0">Applications Received</p>
            </div>
          </div>
        </div>

        {/* Job Posting Section */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="fw-bold mb-0">Your Job Postings</h4>

          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            <FaPlus className="me-2" />
            Post New Job
          </button>
        </div>

        {showForm && (
          <div className="card border-0 shadow-sm p-4 mb-5">
            <h5 className="fw-bold mb-3">Create Job Opening</h5>

            <form onSubmit={handlePostJob}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Job Title</label>
                  <input
                    className="form-control"
                    name="title"
                    value={jobData.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Company Name</label>
                  <input
                    className="form-control"
                    name="companyName"
                    value={jobData.companyName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Location</label>
                  <input
                    className="form-control"
                    name="location"
                    value={jobData.location}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Salary</label>
                  <input
                    className="form-control"
                    name="salary"
                    value={jobData.salary}
                    onChange={handleChange}
                    placeholder="e.g. 4-6 LPA"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Job Type</label>
                  <select
                    className="form-select"
                    name="jobType"
                    value={jobData.jobType}
                    onChange={handleChange}
                  >
                    <option>Full Time</option>
                    <option>Part Time</option>
                    <option>Internship</option>
                    <option>Remote</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Experience</label>
                  <input
                    className="form-control"
                    name="experience"
                    value={jobData.experience}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">
                    Required Skills (comma separated)
                  </label>
                  <input
                    className="form-control"
                    name="requiredSkills"
                    value={jobData.requiredSkills}
                    onChange={handleChange}
                    placeholder="React, JavaScript, HTML, CSS"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Job Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    rows="4"
                    value={jobData.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12 d-flex gap-2">
                  <button type="submit" className="btn btn-primary">
                    Publish Job
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Job Listings */}
        {loading ? (
          <p>Loading dashboard...</p>
        ) : jobs.length === 0 ? (
          <div className="card border-0 shadow-sm p-4 text-center mb-5">
            No job postings yet.
          </div>
        ) : (
          <div className="row g-4 mb-5">
            {jobs.map((job) => (
              <div className="col-md-6 col-lg-4" key={job._id}>
                <div className="card h-100 border-0 shadow-sm p-4">
                  <h5 className="fw-bold">{job.title}</h5>
                  <p className="text-muted mb-2">{job.location}</p>
                  <p className="fw-semibold">{job.salary}</p>
                  <p>
                    {job.jobType} | {job.experience}
                  </p>

                  <span className="badge bg-success align-self-start mb-3">
                    {job.status}
                  </span>

                  <button
                    className="btn btn-outline-danger mt-auto"
                    onClick={() => handleDeleteJob(job._id)}
                  >
                    Delete Job
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Candidate Applications */}
        <h4 className="fw-bold mb-4">Candidate Applications</h4>

        {loading ? (
          <p>Loading applications...</p>
        ) : applications.length === 0 ? (
          <div className="card border-0 shadow-sm p-4 text-center">
            No applications received yet.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered bg-white shadow-sm align-middle">
              <thead className="table-light">
                <tr>
                  <th>Candidate</th>
                  <th>Email</th>
                  <th>Job</th>
                  <th>Resume</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Interview</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr key={application._id}>
                    <td>
                      {application.candidate?.name || "Candidate"}
                    </td>

                    <td>
                      {application.candidate?.email || "-"}
                    </td>

                    <td>
                      {application.job?.title || "-"}
                    </td>

                    <td>
                      {application.resume ? (
                        <div className="d-flex flex-column gap-2">
                          <a
                            href={getResumeUrl(application.resume)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <FaEye className="me-1" />
                            View Resume
                          </a>

                          <button
                            type="button"
                            className="btn btn-outline-success btn-sm"
                            onClick={() =>
                              handleDownloadResume(application._id)
                            }
                          >
                            <FaDownload className="me-1" />
                            Download Resume
                          </button>
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          application.status === "Selected"
                            ? "bg-success"
                            : application.status === "Rejected"
                            ? "bg-danger"
                            : application.status === "Shortlisted"
                            ? "bg-primary"
                            : application.status === "Interview"
                            ? "bg-warning text-dark"
                            : "bg-secondary"
                        }`}
                      >
                        {application.status}
                      </span>
                    </td>

                    <td>
                      <select
                        className="form-select"
                        value={application.status}
                        onChange={(e) =>
                          handleStatusChange(
                            application._id,
                            e.target.value
                          )
                        }
                      >
                        <option>Applied</option>
                        <option>Shortlisted</option>
                        <option>Interview</option>
                        <option>Selected</option>
                        <option>Rejected</option>
                      </select>
                    </td>

                    <td>
                      <div className="d-flex flex-column gap-2">
                        <button
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => openInterviewForm(application)}
                        >
                          <FaCalendarAlt className="me-1" />
                          {application.interview?.date
                            ? "Reschedule"
                            : "Schedule"}
                        </button>

                        {application.interview?.date && (
                          <>
                            <small className="text-success">
                              Scheduled
                            </small>

                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() =>
                                handleCancelInterview(application)
                              }
                              disabled={cancelLoading}
                            >
                              Cancel Interview
                            </button>
                          </>
                        )}
                      </div>
                    </td>

                    <td>
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() =>
                          setSelectedApplication(application)
                        }
                      >
                        <FaEye className="me-1" />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Interview Scheduling / Rescheduling Modal */}
      {showInterviewForm && interviewApplication && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center p-3"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            zIndex: 1060,
          }}
          onClick={closeInterviewForm}
        >
          <div
            className="card border-0 shadow-lg w-100"
            style={{
              maxWidth: "600px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center p-3">
              <h5 className="mb-0">
                <FaCalendarAlt className="me-2" />
                {interviewApplication.interview?.date
                  ? "Reschedule Interview"
                  : "Schedule Interview"}
              </h5>

              <button
                type="button"
                className="btn btn-sm btn-light"
                onClick={closeInterviewForm}
              >
                <FaTimes />
              </button>
            </div>

            <div className="card-body p-4">
              <p className="text-muted">
                Candidate:{" "}
                <strong>
                  {interviewApplication.candidate?.name || "Candidate"}
                </strong>
              </p>

              <p className="text-muted mb-4">
                Job:{" "}
                <strong>
                  {interviewApplication.job?.title || "Job"}
                </strong>
              </p>

              <form onSubmit={handleScheduleInterview}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Interview Date
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    name="date"
                    value={interviewData.date}
                    onChange={handleInterviewChange}
                    min={minimumDate}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Interview Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    name="time"
                    value={interviewData.time}
                    onChange={handleInterviewChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Interview Location
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="location"
                    value={interviewData.location}
                    onChange={handleInterviewChange}
                    placeholder="Office address or Online"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Meeting Link
                  </label>
                  <input
                    type="url"
                    className="form-control"
                    name="meetingLink"
                    value={interviewData.meetingLink}
                    onChange={handleInterviewChange}
                    placeholder="https://meet.google.com/..."
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Additional Notes
                  </label>
                  <textarea
                    className="form-control"
                    name="notes"
                    rows="3"
                    value={interviewData.notes}
                    onChange={handleInterviewChange}
                    placeholder="Enter interview instructions or other details"
                  />
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={interviewLoading}
                  >
                    {interviewLoading
                      ? "Please wait..."
                      : interviewApplication.interview?.date
                      ? "Update Interview"
                      : "Confirm Interview"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeInterviewForm}
                    disabled={interviewLoading}
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Details Modal */}
      {selectedApplication && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center p-3"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            zIndex: 1050,
          }}
          onClick={closeCandidateDetails}
        >
          <div
            className="card border-0 shadow-lg w-100"
            style={{
              maxWidth: "600px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center p-3">
              <h5 className="mb-0">
                <FaUsers className="me-2" />
                Candidate Details
              </h5>

              <button
                type="button"
                className="btn btn-sm btn-light"
                onClick={closeCandidateDetails}
                aria-label="Close"
              >
                <FaTimes />
              </button>
            </div>

            {/* Modal Body */}
            <div className="card-body p-4">
              {selectedApplication.candidate ? (
                <>
                  <h4 className="fw-bold mb-1">
                    {selectedApplication.candidate.name || "Candidate"}
                  </h4>

                  <p className="text-muted mb-4">
                    Applicant for{" "}
                    <strong>
                      {selectedApplication.job?.title || "Job"}
                    </strong>
                  </p>

                  <div className="mb-3">
                    <h6 className="fw-bold">
                      <FaEnvelope className="me-2 text-primary" />
                      Email Address
                    </h6>
                    <p className="ms-4">
                      {selectedApplication.candidate.email || "Not provided"}
                    </p>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">
                      <FaPhone className="me-2 text-primary" />
                      Phone Number
                    </h6>
                    <p className="ms-4">
                      {selectedApplication.candidate.phone || "Not provided"}
                    </p>
                  </div>

                  <hr />

                  <div className="mb-3">
                    <h6 className="fw-bold">
                      <FaCode className="me-2 text-primary" />
                      Skills
                    </h6>

                    {selectedApplication.candidate.skills?.length > 0 ? (
                      <div className="d-flex flex-wrap gap-2 ms-4">
                        {selectedApplication.candidate.skills.map(
                          (skill, index) => (
                            <span
                              className="badge bg-primary"
                              key={`${skill}-${index}`}
                            >
                              {skill}
                            </span>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="ms-4 text-muted">
                        No skills added yet.
                      </p>
                    )}
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">
                      <FaGraduationCap className="me-2 text-primary" />
                      Education
                    </h6>
                    <p className="ms-4">
                      {selectedApplication.candidate.education ||
                        "Not provided"}
                    </p>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">
                      <FaBriefcase className="me-2 text-primary" />
                      Experience
                    </h6>
                    <p className="ms-4">
                      {selectedApplication.candidate.experience ||
                        "Not provided"}
                    </p>
                  </div>

                  <hr />

                  <div className="mb-3">
                    <h6 className="fw-bold">
                      <FaFileAlt className="me-2 text-primary" />
                      Resume
                    </h6>

                    {selectedApplication.resume ? (
                      <div className="d-flex flex-wrap gap-2 ms-4">
                        <a
                          href={getResumeUrl(selectedApplication.resume)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline-primary btn-sm"
                        >
                          <FaEye className="me-2" />
                          View Candidate Resume
                        </a>

                        <button
                          type="button"
                          className="btn btn-outline-success btn-sm"
                          onClick={() =>
                            handleDownloadResume(selectedApplication._id)
                          }
                        >
                          <FaDownload className="me-2" />
                          Download Resume
                        </button>
                      </div>
                    ) : (
                      <p className="ms-4 text-muted">
                        Resume not available.
                      </p>
                    )}
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">Cover Letter</h6>
                    <p className="text-muted">
                      {selectedApplication.coverLetter ||
                        "No cover letter provided."}
                    </p>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold">Application Status</h6>
                    <span className="badge bg-primary">
                      {selectedApplication.status}
                    </span>
                  </div>

                  {/* Interview Details */}
                  <hr />

                  <h6 className="fw-bold text-primary mb-3">
                    <FaCalendarAlt className="me-2" />
                    Interview Details
                  </h6>

                  {selectedApplication.interview?.date ? (
                    <>
                      <p>
                        <strong>Date:</strong>{" "}
                        {new Date(
                          selectedApplication.interview.date
                        ).toLocaleDateString()}
                      </p>

                      <p>
                        <strong>Time:</strong>{" "}
                        {selectedApplication.interview.time || "-"}
                      </p>

                      <p>
                        <strong>Location:</strong>{" "}
                        {selectedApplication.interview.location || "-"}
                      </p>

                      {selectedApplication.interview.meetingLink && (
                        <p>
                          <strong>Meeting Link:</strong>{" "}
                          <a
                            href={selectedApplication.interview.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Join Meeting
                          </a>
                        </p>
                      )}

                      <p>
                        <strong>Notes:</strong>{" "}
                        {selectedApplication.interview.notes || "No notes"}
                      </p>
                    </>
                  ) : (
                    <p className="text-muted">
                      No interview is currently scheduled.
                    </p>
                  )}

                  <div className="d-flex flex-wrap gap-2 mt-3">
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => {
                        const application = selectedApplication;
                        closeCandidateDetails();
                        openInterviewForm(application);
                      }}
                    >
                      <FaCalendarAlt className="me-2" />
                      {selectedApplication.interview?.date
                        ? "Reschedule Interview"
                        : "Schedule Interview"}
                    </button>

                    {selectedApplication.interview?.date && (
                      <button
                        className="btn btn-outline-danger"
                        onClick={() =>
                          handleCancelInterview(selectedApplication)
                        }
                        disabled={cancelLoading}
                      >
                        {cancelLoading
                          ? "Cancelling..."
                          : "Cancel Interview"}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="alert alert-warning mb-0">
                  Candidate information is not available.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="card-footer bg-white text-end p-3">
              <button
                className="btn btn-secondary"
                onClick={closeCandidateDetails}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompanyDashboard;