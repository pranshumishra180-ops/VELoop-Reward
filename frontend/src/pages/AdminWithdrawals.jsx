
import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/AdminWithdrawals.css";

export default function AdminWithdrawals() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchWithdrawals = async () => {
    try {
      const response = await API.get("/admin/withdrawals");
      const data =
        response.data.withdrawals ||
        response.data.data ||
        response.data;

      setWithdrawals(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load withdrawal requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const updateStatus = async (id, status) => {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this request?`)) {
      return;
    }

    try {
      setProcessingId(id);
      setError("");
      setMessage("");

      await API.patch(`/admin/withdrawals/${id}`, { status });

      setMessage(`Withdrawal request ${action}d successfully!`);
      await fetchWithdrawals();
    } catch (err) {
      setError(
        err.response?.data?.message || `Unable to ${action} withdrawal.`
      );
    } finally {
      setProcessingId(null);
    }
  };

  const pendingCount = withdrawals.filter(
    (item) => item.status?.toLowerCase() === "pending"
  ).length;

  const approvedCount = withdrawals.filter(
    (item) => item.status?.toLowerCase() === "approved"
  ).length;

  if (loading) {
    return <div className="admin-withdrawals-page">Loading requests...</div>;
  }

  return (
    <div className="admin-withdrawals-page">
      <header className="admin-withdrawals-header">
        <div>
          <h1>Withdrawal Management 💰</h1>
          <p>Review and manage user withdrawal requests.</p>
        </div>
      </header>

      {message && <div className="admin-withdrawals-success">{message}</div>}
      {error && <div className="admin-withdrawals-error">{error}</div>}

      <div className="admin-withdrawals-stats">
        <div className="admin-withdrawal-stat">
          <span>📋</span>
          <p>Total Requests</p>
          <h2>{withdrawals.length}</h2>
        </div>

        <div className="admin-withdrawal-stat">
          <span>⏳</span>
          <p>Pending</p>
          <h2>{pendingCount}</h2>
        </div>

        <div className="admin-withdrawal-stat">
          <span>✅</span>
          <p>Approved</p>
          <h2>{approvedCount}</h2>
        </div>
      </div>

      <section className="admin-withdrawals-table-card">
        <h2>Withdrawal Requests</h2>

        {withdrawals.length === 0 ? (
          <p className="admin-withdrawals-empty">
            No withdrawal requests found.
          </p>
        ) : (
          <div className="admin-withdrawals-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {withdrawals.map((item) => {
                  const status = item.status?.toLowerCase() || "pending";

                  return (
                    <tr key={item._id}>
                      <td>
                        {item.user?.name || item.user?.email || "User"}
                      </td>
                      <td>{item.amount ?? 0}</td>
                      <td>{item.paymentMethod || item.method || "—"}</td>
                      <td>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td>
                        <span className={`withdrawal-status ${status}`}>
                          {status}
                        </span>
                      </td>
                      <td>
                        {status === "pending" ? (
                          <div className="withdrawal-actions">
                            <button
                              className="withdrawal-approve"
                              disabled={processingId === item._id}
                              onClick={() => updateStatus(item._id, "approved")}
                            >
                              Approve
                            </button>

                            <button
                              className="withdrawal-reject"
                              disabled={processingId === item._id}
                              onClick={() => updateStatus(item._id, "rejected")}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="withdrawal-completed">Processed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
