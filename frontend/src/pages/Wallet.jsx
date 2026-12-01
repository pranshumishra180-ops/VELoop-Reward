
import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/Wallet.css";

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const [walletRes, transactionRes] = await Promise.all([
          API.get("/wallet/me"),
          API.get("/wallet/transactions"),
        ]);

        setWallet(walletRes.data.wallet || walletRes.data);
        setTransactions(
          transactionRes.data.transactions ||
          transactionRes.data.data ||
          transactionRes.data || []
        );
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load wallet.");
      } finally {
        setLoading(false);
      }
    };

    fetchWallet();
  }, []);

  if (loading) return <div className="wallet-page">Loading wallet...</div>;

  return (
    <div className="wallet-page">
      <div className="wallet-header">
        <div>
          <h1>My Wallet 💎</h1>
          <p>Manage your VELOOP rewards and transactions.</p>
        </div>
      </div>

      {error && <p className="wallet-error">{error}</p>}

      <div className="wallet-grid">
        {[
          ["VE Balance", wallet?.VEs ?? 0, "🪙"],
          ["SVE Balance", wallet?.SVEs ?? 0, "💎"],
          ["Gems", wallet?.gems ?? 0, "💠"],
          ["Tokens", wallet?.tokens ?? 0, "🟣"],
          ["XP Points", wallet?.XP ?? 0, "⚡"],
        ].map(([label, value, icon]) => (
          <div className="wallet-card" key={label}>
            <span>{icon}</span>
            <p>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <section className="wallet-history">
        <h2>Transaction History</h2>
        {transactions.length === 0 ? (
          <p className="wallet-empty">No transactions available yet.</p>
        ) : (
          <div className="wallet-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item, index) => (
                  <tr key={item._id || index}>
                    <td>{item.description || item.title || item.type || "Wallet Transaction"}</td>
                    <td>{item.type || "—"}</td>
                    <td>{item.amount ?? 0}</td>
                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>{item.status || "Completed"}</td>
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
