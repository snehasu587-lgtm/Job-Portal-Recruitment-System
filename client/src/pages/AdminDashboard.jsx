import { useEffect, useState } from "react";
import axios from "axios";
import { FaSignOutAlt } from "react-icons/fa";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [error, setError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [updatingUser, setUpdatingUser] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  // Fetch all users
  const fetchUsers = async () => {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      "http://https://jobconnect-backend-62w0.onrender.com/api/admin/users",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setUsers(response.data.users || []);
  };

  // Fetch dashboard data
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login as admin first.");
      setLoading(false);
      setUsersLoading(false);
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const fetchStats = async () => {
      try {
        const response = await axios.get(
          "http://https://jobconnect-backend-62w0.onrender.com/api/admin/dashboard-stats",
          { headers }
        );

        setStats(response.data.stats || response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    const loadUsers = async () => {
      try {
        await fetchUsers();
      } catch (err) {
        setUsersError(
          err.response?.data?.message ||
            "Unable to load users."
        );
      } finally {
        setUsersLoading(false);
      }
    };

    fetchStats();
    loadUsers();
  }, []);

  // Block or unblock user
  const handleUserStatus = async (user) => {
    const newStatus = user.isActive === false;
    const action = newStatus ? "unblock" : "block";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${user.name}?`
      )
    ) {
      return;
    }

    try {
      setUpdatingUser(user._id);
      setActionMessage("");
      setUsersError("");

      const token = localStorage.getItem("token");

      const response = await axios.patch(
        `http://https://jobconnect-backend-62w0.onrender.com/api/admin/users/${user._id}/status`,
        { isActive: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await fetchUsers();
      setActionMessage(response.data.message);
    } catch (err) {
      setUsersError(
        err.response?.data?.message ||
          "Unable to update user status."
      );
    } finally {
      setUpdatingUser("");
    }
  };

  if (loading) {
    return (
      <h3 className="text-center mt-5">
        Loading...
      </h3>
    );
  }

  if (error) {
    return (
      <h4 className="text-center text-danger mt-5">
        {error}
      </h4>
    );
  }

  const cards = [
    { title: "Total Users", value: stats?.totalUsers },
    { title: "Candidates", value: stats?.totalCandidates },
    { title: "Companies", value: stats?.totalCompanies },
    { title: "Total Jobs", value: stats?.totalJobs },
    { title: "Total Applications", value: stats?.totalApplications },
    { title: "Open Jobs", value: stats?.openJobs },
    { title: "Closed Jobs", value: stats?.closedJobs },
  ];

  return (
    <div className="container mt-5 mb-5">

      {/* Dashboard Heading and Logout */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2 className="fw-bold mb-0">
          JobConnect Admin Dashboard
        </h2>

        <button
          className="btn btn-outline-danger"
          onClick={handleLogout}
        >
          <FaSignOutAlt className="me-2" />
          Logout
        </button>
      </div>

      {/* Dashboard Statistics */}
      <div className="row">
        {cards.map((card) => (
          <div
            className="col-md-4 mb-4"
            key={card.title}
          >
            <div className="card shadow-sm p-4 text-center">
              <h5>{card.title}</h5>
              <h2 className="text-primary">
                {card.value ?? 0}
              </h2>
            </div>
          </div>
        ))}
      </div>

      {/* Users Management */}
      <div className="mt-5">
        <h3 className="mb-4">
          Users Management
        </h3>

        {actionMessage && (
          <div className="alert alert-success">
            {actionMessage}
          </div>
        )}

        {usersLoading ? (
          <p>Loading users...</p>
        ) : usersError ? (
          <p className="text-danger">
            {usersError}
          </p>
        ) : users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-striped">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Registered Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user, index) => (
                  <tr key={user._id}>
                    <td>{index + 1}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>

                    <td>
                      <span className="badge bg-primary">
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          user.isActive === false
                            ? "bg-danger"
                            : "bg-success"
                        }`}
                      >
                        {user.isActive === false
                          ? "Blocked"
                          : "Active"}
                      </span>
                    </td>

                    <td>
                      {user.createdAt
                        ? new Date(
                            user.createdAt
                          ).toLocaleDateString()
                        : "N/A"}
                    </td>

                    <td>
                      {user.role === "admin" ? (
                        <span className="text-muted">
                          Protected
                        </span>
                      ) : (
                        <button
                          className={`btn btn-sm ${
                            user.isActive === false
                              ? "btn-success"
                              : "btn-danger"
                          }`}
                          disabled={
                            updatingUser === user._id
                          }
                          onClick={() =>
                            handleUserStatus(user)
                          }
                        >
                          {updatingUser === user._id
                            ? "Updating..."
                            : user.isActive === false
                            ? "Unblock"
                            : "Block"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;