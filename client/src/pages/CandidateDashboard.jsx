import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

import {
  FaBriefcase,
  FaSearch,
  FaMapMarkerAlt,
  FaUser,
  FaSignOutAlt,
  FaClipboardList,
  FaFileAlt,
  FaEdit,
  FaSave,
  FaVideo,
} from "react-icons/fa";

const JOB_API = "http://https://jobconnect-backend-62w0.onrender.com/api/jobs";
const APPLICATION_API = "http://https://jobconnect-backend-62w0.onrender.com/api/applications";
const PROFILE_API = "http://https://jobconnect-backend-62w0.onrender.com/api/auth/profile";

function CandidateDashboard() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedJob, setSelectedJob] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");

  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "{}")
  );

  const token = localStorage.getItem("token");

  const [profileData, setProfileData] = useState({
    phone: user.phone || "",
    skills: Array.isArray(user.skills) ? user.skills.join(", ") : "",
    education: user.education || "",
    experience: user.experience || "Fresher",
  });

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch jobs and applications
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const jobResponse = await axios.get(JOB_API);
      setJobs(jobResponse.data.jobs || []);

      const applicationResponse = await axios.get(
        `${APPLICATION_API}/my-applications`,
        { headers }
      );

      setApplications(applicationResponse.data.applications || []);
    } catch (err) {
      console.error("Dashboard error:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setError(
          "Your session has expired or your account is unavailable. Please log in again."
        );
      } else {
        setError("Unable to load dashboard information.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchDashboardData();
  }, []);

  // Search jobs
  const filteredJobs = jobs.filter((job) => {
    const keyword = search.toLowerCase().trim();
    const city = location.toLowerCase().trim();

    const matchesKeyword =
      job.title?.toLowerCase().includes(keyword) ||
      job.companyName?.toLowerCase().includes(keyword) ||
      job.description?.toLowerCase().includes(keyword) ||
      job.requiredSkills?.some((skill) =>
        skill.toLowerCase().includes(keyword)
      );

    const matchesLocation = job.location
      ?.toLowerCase()
      .includes(city);

    return matchesKeyword && matchesLocation && job.status === "Open";
  });

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Open profile editor
  const handleEditProfile = () => {
    setProfileData({
      phone: user.phone || "",
      skills: Array.isArray(user.skills) ? user.skills.join(", ") : "",
      education: user.education || "",
      experience: user.experience || "Fresher",
    });

    setProfileMessage("");
    setProfileError("");
    setShowProfileForm(true);
  };

  // Handle profile form changes
  const handleProfileChange = (e) => {
    setProfileData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Save candidate profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    try {
      setProfileLoading(true);
      setProfileMessage("");
      setProfileError("");

      const skillsArray = profileData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      const response = await axios.put(
        PROFILE_API,
        {
          phone: profileData.phone.trim(),
          skills: skillsArray,
          education: profileData.education.trim(),
          experience: profileData.experience.trim(),
        },
        { headers }
      );

      const updatedUser = {
        ...user,
        ...response.data.user,
        id: response.data.user.id || user.id || user._id,
      };

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setProfileData({
        phone: updatedUser.phone || "",
        skills: Array.isArray(updatedUser.skills)
          ? updatedUser.skills.join(", ")
          : "",
        education: updatedUser.education || "",
        experience: updatedUser.experience || "Fresher",
      });

      setProfileMessage(
        response.data.message || "Profile updated successfully!"
      );

      setShowProfileForm(false);
    } catch (err) {
      console.error("Profile update error:", err);

      setProfileError(
        err.response?.data?.message ||
          "Unable to update profile. Please try again."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // Open application form
  const handleApplyClick = (job) => {
    setSelectedJob(job);
    setResumeFile(null);
    setCoverLetter("");
    setMessage("");
    setApplicationError("");
  };

  // Handle resume selection
  const handleResumeChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setResumeFile(null);
      return;
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setResumeFile(null);
      e.target.value = "";
      setApplicationError("Please select a valid PDF resume.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setResumeFile(null);
      e.target.value = "";
      setApplicationError("Resume file size must be less than 5 MB.");
      return;
    }

    setResumeFile(file);
    setApplicationError("");
  };

  // Submit application
  const handleApplySubmit = async (e) => {
    e.preventDefault();

    if (!resumeFile) {
      setApplicationError("Please upload your resume in PDF format.");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");
      setApplicationError("");

      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("coverLetter", coverLetter);

      const response = await axios.post(
        `${APPLICATION_API}/${selectedJob._id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        response.data.message || "Application submitted successfully!"
      );

      const applicationResponse = await axios.get(
        `${APPLICATION_API}/my-applications`,
        { headers }
      );

      setApplications(applicationResponse.data.applications || []);

      setSelectedJob(null);
      setResumeFile(null);
      setCoverLetter("");
    } catch (err) {
      console.error("Application error:", err);

      setApplicationError(
        err.response?.data?.message ||
          "Unable to submit application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Application status color
  const getStatusClass = (status) => {
    switch (status) {
      case "Selected":
        return "success";
      case "Rejected":
        return "danger";
      case "Shortlisted":
        return "primary";
      case "Interview":
        return "warning";
      default:
        return "secondary";
    }
  };

  // Format interview date
  const formatInterviewDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="container-fluid bg-light min-vh-100 p-0">
      {/* Navbar */}
      <nav className="navbar bg-white shadow-sm px-4 py-3">
        <Link to="/" className="navbar-brand fw-bold fs-3">
          Job<span className="text-primary">Connect</span>
        </Link>

        <div className="d-flex align-items-center gap-3">
          <span className="text-muted">
            <FaUser className="me-2" />
            {user.name || "Candidate"}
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
        {/* Welcome */}
        <div className="mb-4">
          <h2 className="fw-bold">
            Welcome, {user.name || "Candidate"}!
          </h2>

          <p className="text-muted">
            Find your next opportunity and build your career.
          </p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {/* Candidate Profile */}
        <div className="card border-0 shadow-sm p-4 mb-5">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
            <div>
              <h4 className="fw-bold mb-1">
                <FaUser className="text-primary me-2" />
                My Profile
              </h4>
              <p className="text-muted mb-0">
                Keep your profile updated for recruiters.
              </p>
            </div>

            <button
              className="btn btn-outline-primary"
              onClick={handleEditProfile}
            >
              <FaEdit className="me-2" />
              Edit Profile
            </button>
          </div>

          {profileMessage && (
            <div className="alert alert-success">
              {profileMessage}
            </div>
          )}

          <div className="row g-3">
            <div className="col-md-6">
              <strong>Full Name</strong>
              <p className="text-muted">{user.name || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Email</strong>
              <p className="text-muted">{user.email || "-"}</p>
            </div>

            <div className="col-md-6">
              <strong>Phone Number</strong>
              <p className="text-muted">{user.phone || "Not provided"}</p>
            </div>

            <div className="col-md-6">
              <strong>Education</strong>
              <p className="text-muted">{user.education || "Not provided"}</p>
            </div>

            <div className="col-md-6">
              <strong>Experience</strong>
              <p className="text-muted">{user.experience || "Not provided"}</p>
            </div>

            <div className="col-md-6">
              <strong>Skills</strong>
              <p className="text-muted">
                {user.skills?.length
                  ? user.skills.join(", ")
                  : "No skills added yet"}
              </p>
            </div>
          </div>

          {showProfileForm && (
            <div className="border-top pt-4 mt-3">
              <h5 className="fw-bold mb-3">Edit Your Profile</h5>

              {profileError && (
                <div className="alert alert-danger">
                  {profileError}
                </div>
              )}

              <form onSubmit={handleProfileSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      value={profileData.phone}
                      onChange={handleProfileChange}
                      pattern="^\+?[0-9]{7,15}$"
                      title="Enter a valid phone number with 7 to 15 digits."
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Education</label>
                    <input
                      type="text"
                      name="education"
                      className="form-control"
                      placeholder="e.g. BCA, MCA"
                      value={profileData.education}
                      onChange={handleProfileChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Experience</label>
                    <input
                      type="text"
                      name="experience"
                      className="form-control"
                      placeholder="e.g. Fresher, 1 year"
                      value={profileData.experience}
                      onChange={handleProfileChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Skills (comma separated)
                    </label>
                    <input
                      type="text"
                      name="skills"
                      className="form-control"
                      placeholder="Python, Java, React, SQL"
                      value={profileData.skills}
                      onChange={handleProfileChange}
                    />
                  </div>

                  <div className="col-12 d-flex gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={profileLoading}
                    >
                      <FaSave className="me-2" />
                      {profileLoading ? "Saving..." : "Save Profile"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setShowProfileForm(false);
                        setProfileError("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="row g-4 mb-5">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <FaBriefcase className="text-primary fs-2 mb-3" />
              <h3>{jobs.length}</h3>
              <p className="text-muted mb-0">Available Jobs</p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <FaClipboardList className="text-success fs-2 mb-3" />
              <h3>{applications.length}</h3>
              <p className="text-muted mb-0">Applications</p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4">
              <FaUser className="text-warning fs-2 mb-3" />
              <h3>Candidate</h3>
              <p className="text-muted mb-0">Account Type</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card border-0 shadow-sm p-4 mb-5">
          <h4 className="fw-bold mb-3">Find Your Dream Job</h4>

          <div className="row g-3">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text">
                  <FaSearch />
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Job title, company or skill"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text">
                  <FaMapMarkerAlt />
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-2">
              <button
                className="btn btn-primary w-100"
                onClick={() =>
                  document
                    .getElementById("job-list")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Job Listings */}
        <div id="job-list">
          <h4 className="fw-bold mb-4">Latest Job Opportunities</h4>

          {loading ? (
            <p className="text-center">Loading jobs...</p>
          ) : filteredJobs.length === 0 ? (
            <div className="card border-0 shadow-sm p-4 text-center">
              <h5>No jobs found</h5>
              <p className="text-muted mb-0">
                Try another keyword or location.
              </p>
            </div>
          ) : (
            <div className="row g-4">
              {filteredJobs.map((job) => (
                <div className="col-md-6 col-lg-4" key={job._id}>
                  <div className="card h-100 border-0 shadow-sm p-4">
                    <div className="bg-primary bg-opacity-10 p-3 rounded mb-3 d-inline-block">
                      <FaBriefcase className="text-primary fs-4" />
                    </div>

                    <h5 className="fw-bold">{job.title}</h5>

                    <p className="text-primary mb-2">
                      {job.companyName}
                    </p>

                    <p className="text-muted mb-2">
                      <FaMapMarkerAlt className="me-2" />
                      {job.location}
                    </p>

                    <p className="text-muted">
                      {job.jobType} | {job.experience}
                    </p>

                    <p className="fw-bold">{job.salary}</p>

                    <button
                      className="btn btn-outline-primary mt-auto"
                      onClick={() => handleApplyClick(job)}
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Applications */}
        <div className="mt-5">
          <h4 className="fw-bold mb-4">
            <FaClipboardList className="me-2 text-primary" />
            My Applications
          </h4>

          {applications.length === 0 ? (
            <div className="card border-0 shadow-sm p-4 text-center">
              <FaFileAlt className="fs-1 text-muted mb-3" />
              <h5>No applications yet</h5>
              <p className="text-muted mb-0">
                Apply for a job to see your application status here.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered bg-white shadow-sm align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Applied On</th>
                    <th>Status</th>
                    <th>Interview Details</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map((application) => {
                    const interview = application.interview;

                    return (
                      <tr key={application._id}>
                        <td>
                          {application.job?.title || "Job unavailable"}
                        </td>

                        <td>
                          {application.company?.companyName ||
                            application.company?.name ||
                            "Company"}
                        </td>

                        <td>{application.job?.location || "-"}</td>

                        <td>
                          {new Date(
                            application.createdAt
                          ).toLocaleDateString()}
                        </td>

                        <td>
                          <span
                            className={`badge bg-${getStatusClass(
                              application.status
                            )}`}
                          >
                            {application.status}
                          </span>
                        </td>

                        <td style={{ minWidth: "220px" }}>
                          {interview?.date ? (
                            <div>
                              <p className="mb-1">
                                <strong>Date:</strong>{" "}
                                {formatInterviewDate(interview.date)}
                              </p>

                              <p className="mb-1">
                                <strong>Time:</strong>{" "}
                                {interview.time || "-"}
                              </p>

                              <p className="mb-2">
                                <strong>Location:</strong>{" "}
                                {interview.location || "Not specified"}
                              </p>

                              {interview.meetingLink && (
                                <a
                                  href={interview.meetingLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-sm btn-outline-primary mb-2"
                                >
                                  <FaVideo className="me-1" />
                                  Join Interview
                                </a>
                              )}

                              {interview.notes && (
                                <p className="small text-muted mb-0">
                                  <strong>Notes:</strong>{" "}
                                  {interview.notes}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted">
                              Not scheduled
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Application Modal */}
      {selectedJob && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Apply for {selectedJob.title}
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedJob(null)}
                ></button>
              </div>

              <div className="modal-body">
                <p className="text-primary fw-semibold">
                  {selectedJob.companyName}
                </p>

                {applicationError && (
                  <div className="alert alert-danger">
                    {applicationError}
                  </div>
                )}

                <form onSubmit={handleApplySubmit}>
                  <div className="mb-3">
                    <label className="form-label">
                      Upload Resume (PDF only)
                    </label>

                    <input
                      type="file"
                      className="form-control"
                      accept=".pdf,application/pdf"
                      onChange={handleResumeChange}
                      required
                    />

                    <small className="text-muted d-block mt-2">
                      Upload your resume in PDF format. Maximum file size: 5 MB.
                    </small>

                    {resumeFile && (
                      <div className="text-success mt-2">
                        <FaFileAlt className="me-2" />
                        Selected: {resumeFile.name}
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Cover Letter</label>

                    <textarea
                      className="form-control"
                      rows="4"
                      placeholder="Write a short cover letter (optional)"
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Submitting..."
                      : "Submit Application"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CandidateDashboard;