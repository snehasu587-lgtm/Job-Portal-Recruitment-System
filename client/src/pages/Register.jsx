import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function Register() {
  const navigate = useNavigate();

  const initialFormData = {
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "candidate",
    companyName: "",
    location: "",
    industry: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (
      formData.role === "company" &&
      !formData.companyName.trim()
    ) {
      setError("Please enter your company name.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://https://jobconnect-backend-62w0.onrender.com/api/auth/register",
        {
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          companyName: formData.companyName.trim(),
          location: formData.location.trim(),
          industry: formData.industry.trim(),
        }
      );

      setMessage(
        response.data.message || "Registration successful!"
      );

      setFormData({ ...initialFormData });
      setShowPassword(false);

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="card shadow border-0 p-4">

            {/* Heading */}
            <div className="text-center mb-4">
              <h2 className="fw-bold">
                Job<span className="text-primary">Connect</span>
              </h2>

              <h4 className="mt-3">Create Your Account</h4>

              <p className="text-muted">
                Join JobConnect and explore new opportunities.
              </p>
            </div>

            {/* Success Message */}
            {message && (
              <div className="alert alert-success">
                {message}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* Full Name */}
              <div className="mb-3">
                <label className="form-label">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Email */}
              <div className="mb-3">
                <label className="form-label">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Phone */}
              <div className="mb-3">
                <label className="form-label">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Password with Show/Hide Icon */}
              <div className="mb-3">
                <label className="form-label">
                  Password
                </label>

                <div className="input-group">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className="form-control"
                    placeholder="Create a password (minimum 6 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <FaEyeSlash />
                    ) : (
                      <FaEye />
                    )}
                  </button>
                </div>
              </div>

              {/* Register As */}
              <div className="mb-3">
                <label className="form-label">
                  Register As
                </label>

                <select
                  name="role"
                  className="form-select"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="candidate">
                    Job Seeker / Candidate
                  </option>

                  <option value="company">
                    Company / Recruiter
                  </option>
                </select>
              </div>

              {/* Company Details */}
              {formData.role === "company" && (
                <>
                  <div className="mb-3">
                    <label className="form-label">
                      Company Name
                    </label>

                    <input
                      type="text"
                      name="companyName"
                      className="form-control"
                      placeholder="Enter company name"
                      value={formData.companyName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Company Location
                    </label>

                    <input
                      type="text"
                      name="location"
                      className="form-control"
                      placeholder="Enter company location"
                      value={formData.location}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Industry
                    </label>

                    <input
                      type="text"
                      name="industry"
                      className="form-control"
                      placeholder="Example: Information Technology"
                      value={formData.industry}
                      onChange={handleChange}
                    />
                  </div>
                </>
              )}

              {/* Register Button */}
              <button
                type="submit"
                className="btn btn-primary w-100 mt-3"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Register"}
              </button>

            </form>

            {/* Login Link */}
            <div className="text-center mt-4">
              <p className="text-muted">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-primary"
                >
                  Login
                </Link>
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;