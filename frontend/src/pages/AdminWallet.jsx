
import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/AdminWallet.css";

export default function AdminWallet() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    userId: "",
    currency: "VEs",
    operation: "add",
    amount: "",
    reason: "",
  });

  const fetchUsers = async () => {
    try {
      const response = await API.get("/admin/users");
      const userList =
        response.data.users ||
        response.data.data ||
        response.data;

      setUsers(Array.isArray(userList) ? userList : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.userId || !form.amount || Number(form.amount) <= 0) {
      setError("Please select a user and enter a valid amount.");
      return;
    }

    try {
      setSubmitting(true);

      await API.patch("/admin/wallet/adjust", {
        userId: form.userId,
        currency: form.currency,
        operation: form.operation,
        amount: Number(form.amount),
        reason: form.reason,
      });

      setMessage("Wallet balance updated successfully! 🎉");
      setForm({
        userId: "",
        currency: "VEs",
        operation: "add",
        amount: "",
        reason: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Wallet adjustment failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="admin-wallet-page">Loading users...</div>;
  }

  return (
    <div className="admin-wallet-page">
      <div className="admin-wallet-header">
        <div>
          <h1>Wallet Management 💎</h1>
          <p>Manage user reward balances from the admin panel.</p>
        </div>
      </div>

      <div className="admin-wallet-stats">
        <div className="admin-wallet-stat">
          <span>👥</span>
          <p>Total Users</p>
          <h2>{users.length}</h2>
        </div>
        <div className="admin-wallet-stat">
          <span>💰</span>
          <p>Wallet Operations</p>
          <h2>Admin</h2>
        </div>
      </div>

      <div className="admin-wallet-form-card">
        <h2>Adjust User Wallet</h2>
        <p className="admin-wallet-subtitle">
          Add or deduct reward currency from a user's wallet.
        </p>

        {message && <div className="admin-wallet-success">{message}</div>}
        {error && <div className="admin-wallet-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="admin-wallet-field">
            <label>Select User</label>
            <select
              name="userId"
              value={form.userId}
              onChange={handleChange}
              required
            >
              <option value="">Choose a user</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div className="admin-wallet-row">
            <div className="admin-wallet-field">
              <label>Currency</label>
              <select
                name="currency"
                value={form.currency}
                onChange={handleChange}
              >
                <option value="VEs">VE</option>
                <option value="SVEs">SVE</option>
                <option value="gems">Gems</option>
                <option value="tokens">Tokens</option>
                <option value="XP">XP</option>
              </select>
            </div>

            <div className="admin-wallet-field">
              <label>Operation</label>
              <select
                name="operation"
                value={form.operation}
                onChange={handleChange}
              >
                <option value="add">Add Balance</option>
                <option value="deduct">Deduct Balance</option>
              </select>
            </div>
          </div>

          <div className="admin-wallet-field">
            <label>Amount</label>
            <input
              type="number"
              name="amount"
              min="1"
              value={form.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              required
            />
          </div>

          <div className="admin-wallet-field">
            <label>Reason</label>
            <textarea
              name="reason"
              value={form.reason}
              onChange={handleChange}
              placeholder="Enter reason for this adjustment"
              rows="3"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="admin-wallet-submit"
          >
            {submitting ? "Updating..." : "Update Wallet"}
          </button>
        </form>
      </div>
    </div>
  );
}
