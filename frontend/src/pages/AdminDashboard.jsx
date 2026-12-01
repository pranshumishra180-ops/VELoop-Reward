
import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      const [statsResponse, usersResponse, logsResponse] =
        await Promise.all([
          API.get("/admin/dashboard"),
          API.get("/admin/users"),
          API.get("/admin/audit-logs"),
        ]);

      setStats(
        statsResponse.data?.stats ||
        statsResponse.data?.data ||
        statsResponse.data ||
        {}
      );

      setUsers(
        usersResponse.data?.users ||
        usersResponse.data?.data?.users ||
        []
      );

      setAuditLogs(
        logsResponse.data?.logs ||
        logsResponse.data?.auditLogs ||
        []
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUserStatus = async (userId, isActive) => {
    try {
      await API.patch(`/admin/users/${userId}/status`, {
        isActive: !isActive,
      });

      setMessage("User status updated successfully.");
      fetchAdminData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to update user status."
      );
    }
  };

  const filteredUsers = users.filter((user) =>
    `${user.name || ""} ${user.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="admin-container">
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="admin-container">

      <div className="admin-header">
        <div>
          <h1>Admin Dashboard 🛡️</h1>
          <p>Manage users and monitor VELOOP Rewards.</p>
        </div>
      </div>

      {message && (
        <div className="admin-message">
          {message}
        </div>
      )}

      <div className="admin-stats-grid">

        <div className="admin-card admin-stat-card">
          <h3>Total Users</h3>
          <h2>{stats.totalUsers ?? 0}</h2>
        </div>

        <div className="admin-card admin-stat-card">
          <h3>Active Users</h3>
          <h2>{stats.activeUsers ?? 0}</h2>
        </div>

        <div className="admin-card admin-stat-card">
          <h3>Inactive Users</h3>
          <h2>{stats.inactiveUsers ?? 0}</h2>
        </div>

        <div className="admin-card admin-stat-card">
          <h3>Total Referrals</h3>
          <h2>{stats.totalReferrals ?? 0}</h2>
        </div>

      </div>

      <section className="admin-section admin-card">

        <h2>User Management</h2>

        <input
          type="text"
          className="admin-search"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="admin-table-wrapper">
          <table className="admin-table">

            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>

                    <td>
                      <span
                        className={`admin-status ${
                          user.isActive ? "active" : "inactive"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <button
                        className={`admin-action-btn ${
                          user.isActive ? "danger" : "success"
                        }`}
                        disabled={user.role === "admin"}
                        onClick={() =>
                          handleUserStatus(user._id, user.isActive)
                        }
                      >
                        {user.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No users found.</td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </section>

      <section className="admin-section admin-card">

        <h2>Recent Admin Activity</h2>

        {auditLogs.length === 0 ? (
          <p>No audit logs available.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">

              <thead>
                <tr>
                  <th>Action</th>
                  <th>Admin</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log._id}>
                    <td>{log.action || "Activity"}</td>
                    <td>
                      {log.adminId?.name ||
                        log.admin?.name ||
                        "Admin"}
                    </td>
                    <td>
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString()
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>

    </div>
  );
}

export default AdminDashboard;
