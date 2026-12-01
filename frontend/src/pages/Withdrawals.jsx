
import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/Withdrawals.css";

function Withdrawals() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWithdrawals = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/profile/withdrawals");
        const data = response.data;

        const records = Array.isArray(data)
          ? data
          : data?.withdrawals ||
            data?.data?.withdrawals ||
            data?.data ||
            [];

        setWithdrawals(Array.isArray(records) ? records : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load withdrawal history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWithdrawals();
  }, []);

  const totalAmount = withdrawals.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const getStatus = (status) => {
    const value = String(status || "pending").toLowerCase();

    if (value.includes("approv") || value === "completed" || value === "success") {
      return "approved";
    }

    if (value.includes("reject") || value === "failed") {
      return "rejected";
    }

    return "pending";
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "N/A"
      : parsedDate.toLocaleString();
  };

  return (
    <div className="withdrawals-page">
      <div className="withdrawals-header">
        <div>
          <span className="withdrawals-eyebrow">VELOOP REWARDS</span>
          <h1>My Withdrawals</h1>
          <p>Track your withdrawal requests and payment history.</p>
        </div>

        <div className="withdrawals-header-icon">↗</div>
      </div>

      <div className="withdrawals-stats">
        <div className="withdrawal-stat-card">
          <span>Total Requests</span>
          <strong>{withdrawals.length}</strong>
          <small>All withdrawal requests</small>
        </div>

        <div className="withdrawal-stat-card">
          <span>Total Amount</span>
          <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
          <small>Combined requested amount</small>
        </div>

        <div className="withdrawal-stat-card">
          <span>Pending Requests</span>
          <strong>
            {withdrawals.filter((item) => getStatus(item.status) === "pending").length}
          </strong>
          <small>Awaiting review</small>
        </div>
      </div>

      <section className="withdrawals-section">
        <div className="withdrawals-section-heading">
          <div>
            <h2>Withdrawal History</h2>
            <p>Your recent withdrawal requests and their current status.</p>
          </div>
        </div>

        {error && <div className="withdrawals-error">{error}</div>}

        {loading ? (
          <div className="withdrawals-empty">Loading withdrawal history...</div>
        ) : withdrawals.length === 0 ? (
          <div className="withdrawals-empty">
            <div className="withdrawals-empty-icon">₹</div>
            <h3>No Withdrawals Yet</h3>
            <p>Your withdrawal requests will appear here when available.</p>
          </div>
        ) : (
          <div className="withdrawals-table-wrapper">
            <table className="withdrawals-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {withdrawals.map((item, index) => {
                  const status = getStatus(item.status);

                  return (
                    <tr key={item._id || item.id || index}>
                      <td>
                        {item._id
                          ? `#${String(item._id).slice(-8).toUpperCase()}`
                          : `#${index + 1}`}
                      </td>

                      <td className="withdrawal-amount">
                        ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                      </td>

                      <td>
                        {item.paymentMethod ||
                          item.method ||
                          item.paymentDetails?.method ||
                          "N/A"}
                      </td>

                      <td>{formatDate(item.createdAt || item.date)}</td>

                      <td>
                        <span className={`withdrawal-status ${status}`}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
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

export default Withdrawals;