import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "../styles/Referrals.css";
function Referrals() {
  const navigate = useNavigate();

  const [referrals, setReferrals] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReferrals = async () => {
      try {
        const [referralsResponse, summaryResponse] = await Promise.all([
          API.get("/profile/referrals"),
          API.get("/profile/referral-summary"),
        ]);

        setReferrals(referralsResponse.data?.referrals || []);

        setSummary(
          summaryResponse.data?.referralSummary || {}
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load referral details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReferrals();
  }, []);

  const getStatusCount = (status) => {
    return summary[status]?.totalReferrals || 0;
  };

  const getRewardXP = (status) => {
    return summary[status]?.totalRewardXP || 0;
  };

  const copyReferralCode = async () => {
    const code = referrals[0]?.referralCode;

    if (!code) {
      alert("Referral code is not available yet.");
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      alert("Referral code copied successfully!");
    } catch {
      alert("Unable to copy referral code.");
    }
  };

  if (loading) {
    return (
      <div className="referrals-container">
        <h2>Loading referrals...</h2>
      </div>
    );
  }

  return (
    <div className="referrals-container">

      <div className="referrals-header">
        <div>
          <h1>My Referrals 🤝</h1>
          <p>Invite friends and track your referral activity.</p>
        </div>

        <button
          className="referral-back-btn"
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>

      {error && (
        <div className="referral-error">
          {error}
        </div>
      )}

      <div className="referral-code-card">
        <div>
          <h2>Your Referral Code</h2>

          <p>
            Share your referral code with friends.
          </p>

          <h3>
            {referrals[0]?.referralCode || "Not available"}
          </h3>
        </div>

        <button onClick={copyReferralCode}>
          Copy Code
        </button>
      </div>

      <div className="referral-stats-grid">

        <div className="referral-stat-card">
          <h3>Total Referrals</h3>
          <h2>
            {summary.pending?.totalReferrals +
              summary.completed?.totalReferrals +
              summary.rewarded?.totalReferrals +
              summary.rejected?.totalReferrals || referrals.length}
          </h2>
        </div>

        <div className="referral-stat-card">
          <h3>Pending</h3>
          <h2>{getStatusCount("pending")}</h2>
        </div>

        <div className="referral-stat-card">
          <h3>Completed</h3>
          <h2>{getStatusCount("completed")}</h2>
        </div>

        <div className="referral-stat-card">
          <h3>Rewarded</h3>
          <h2>{getStatusCount("rewarded")}</h2>
        </div>

      </div>

      <div className="referral-reward-card">
        <h2>Referral Rewards 🎁</h2>

        <div className="referral-reward-details">
          <div>
            <p>Completed Referral XP</p>
            <h3>{getRewardXP("completed")} XP</h3>
          </div>

          <div>
            <p>Rewarded Referral XP</p>
            <h3>{getRewardXP("rewarded")} XP</h3>
          </div>
        </div>
      </div>

      <div className="referral-history-card">
        <h2>Referral History</h2>

        {referrals.length === 0 ? (
          <p className="no-referrals">
            No referrals found yet. Invite your friends to get started!
          </p>
        ) : (
          <div className="referral-table-wrapper">
            <table className="referral-table">
              <thead>
                <tr>
                  <th>Friend</th>
                  <th>Email</th>
                  <th>Referral Code</th>
                  <th>Status</th>
                  <th>Reward XP</th>
                </tr>
              </thead>

              <tbody>
                {referrals.map((referral) => (
                  <tr key={referral._id}>
                    <td>
                      {referral.referredUserId?.name || "N/A"}
                    </td>

                    <td>
                      {referral.referredUserId?.email || "N/A"}
                    </td>

                    <td>
                      {referral.referralCode || "N/A"}
                    </td>

                    <td>
                      <span
                        className={`referral-status ${referral.status}`}
                      >
                        {referral.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      {referral.rewardXP || 0} XP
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

export default Referrals;