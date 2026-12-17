import { useState, useEffect } from "react";
import axios from "axios";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import CandidateDashboard from "./pages/CandidateDashboard";
import CompanyDashboard from "./pages/CompanyDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import {
  FaSearch,
  FaMapMarkerAlt,
  FaBriefcase,
  FaUsers,
  FaBuilding,
  FaArrowRight,
} from "react-icons/fa";
import "./App.css";
const API = "http://https://jobconnect-backend-62w0.onrender.com/api/jobs";
function Home() {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Fetch jobs from backend
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get(API);
        const jobList = response.data.jobs || [];
        setJobs(jobList);
        setFilteredJobs(jobList);
      } catch (err) {
        console.error("Error fetching jobs:", err);
        setError("Unable to load jobs. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);
  // Search jobs
  const searchJobs = () => {
    const results = jobs.filter((job) => {
      const titleMatch =
        job.title?.toLowerCase().includes(jobTitle.toLowerCase()) ||
        job.description?.toLowerCase().includes(jobTitle.toLowerCase()) ||
        job.requiredSkills?.some((skill) =>
          skill.toLowerCase().includes(jobTitle.toLowerCase())
        ) ||
        job.companyName?.toLowerCase().includes(jobTitle.toLowerCase());
      const locationMatch = job.location
        ?.toLowerCase()
        .includes(location.toLowerCase());
      return titleMatch && locationMatch;
    });
    setFilteredJobs(results);
  };
  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4 py-3">
        <a className="navbar-brand logo" href="/">
          Job<span>Connect</span>
        </a>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMenu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarMenu">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item">
              <a className="nav-link active" href="#home">
                Home
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#jobs">
                Find Jobs
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#companies">
                Companies
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#about">
                About Us
              </a>
            </li>
          </ul>
          <div className="d-flex gap-2">
            <Link to="/login" className="btn btn-outline-primary">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary">
              Register
            </Link>
          </div>
        </div>
      </nav>
      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <p className="hero-tag">YOUR CAREER STARTS HERE</p>
              <h1>
                Find Your <span>Dream Job</span> Today
              </h1>
              <p className="hero-description">
                Discover exciting career opportunities, connect with
                top companies and take the next step in your professional
                journey.
              </p>
              <div className="search-box">
                <div className="search-input">
                  <FaSearch />
                  <input
                    type="text"
                    placeholder="Job title or keyword"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </div>
                <div className="search-input">
                  <FaMapMarkerAlt />
                  <input
                    type="text"
                    placeholder="Location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <button
                  className="btn btn-primary search-button"
                  onClick={searchJobs}
                >
                  Search Jobs
                </button>
              </div>
            </div>
            <div className="col-lg-5 text-center hero-image">
              <FaBriefcase />
              <h3>Build Your Future</h3>
              <p>Your next opportunity is waiting for you.</p>
            </div>
          </div>
        </div>
      </section>
      {/* Statistics */}
      <section className="stats-section container">
        <div className="row text-center">
          <div className="col-md-4 stat-item">
            <FaBriefcase />
            <h3>{jobs.length}</h3>
            <p>Active Jobs</p>
          </div>
          <div className="col-md-4 stat-item">
            <FaBuilding />
            <h3>500+</h3>
            <p>Companies</p>
          </div>
          <div className="col-md-4 stat-item">
            <FaUsers />
            <h3>10,000+</h3>
            <p>Job Seekers</p>
          </div>
        </div>
      </section>
      {/* Featured Jobs */}
      <section className="jobs-section container" id="jobs">
        <div className="section-heading">
          <div>
            <p className="section-tag">CAREER OPPORTUNITIES</p>
            <h2>Featured Jobs</h2>
            <p>Explore the latest job opportunities.</p>
          </div>
          <a href="#jobs" className="view-all">
            View All Jobs <FaArrowRight />
          </a>
        </div>
        <div className="row">
          {loading ? (
            <div className="col-12 text-center">
              <h5>Loading jobs...</h5>
            </div>
          ) : error ? (
            <div className="col-12 text-center text-danger">
              <p>{error}</p>
            </div>
          ) : filteredJobs.length > 0 ? (
            filteredJobs.map((job) => (
              <div className="col-lg-4 col-md-6 mb-4" key={job._id}>
                <div className="job-card">
                  <div className="job-icon">
                    <FaBriefcase />
                  </div>
                  <h4>{job.title}</h4>
                  <p className="company-name">{job.companyName}</p>
                  <div className="job-details">
                    <span>
                      <FaMapMarkerAlt /> {job.location}
                    </span>
                    <span>{job.jobType}</span>
                  </div>
                  <div className="job-footer">
                    <strong>{job.salary}</strong>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() =>
                        alert("Please login to apply for this job.")
                      }
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-12 text-center">
              <h5>No jobs found.</h5>
              <p>Try searching with a different keyword or location.</p>
            </div>
          )}
        </div>
      </section>
      {/* Footer */}
      <footer className="footer" id="about">
        <h3>JobConnect</h3>
        <p>
          Connecting talented people with great opportunities.
        </p>
        <p>© 2026 JobConnect. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/company-dashboard" element={<CompanyDashboard />} />
        <Route path="/candidate-dashboard" element={<CandidateDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />

      </Routes>
    </BrowserRouter>
  );
}
export default App;