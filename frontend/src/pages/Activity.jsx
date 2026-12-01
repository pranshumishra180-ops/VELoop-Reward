
import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/Activity.css";

function Activity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/profile/activity");

        const data = response.data;

        setActivities(
          Array.isArray(data)
            ? data
            : data?.activities || data?.data?.activities || data?.data || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load activity history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
  };

  const getActivityTitle = (activity) =>
    activity.title || activity.action || activity.type || "Account Activity";

  const getActivityDescription = (activity) =>
    activity.description ||
    activity.message ||
    activity.details ||
    "Your account activity was recorded.";

  return (
    <div className="activity-page">
      <div className="activity-header">
        <div>
          <span className="activity-eyebrow">ACCOUNT OVERVIEW</span>
          <h1>Activity History</h1>
          <p>Keep track of your recent VELOOP Rewards activities.</p>
        </div>

        <div className="activity-count-card">
          <span>Total Activities</span>
          <strong>{activities.length}</strong>
        </div>
      </div>

      {error && <div className="activity-error">{error}</div>}

      {loading ? (
        <div className="activity-empty">Loading your activities...</div>
      ) : activities.length === 0 ? (
        <div className="activity-empty">
          <div className="activity-empty-icon">◷</div>
          <h2>No Activities Yet</h2>
          <p>Your account activities will appear here.</p>
        </div>
      ) : (
        <div className="activity-list">
          {activities.map((activity, index) => (
            <div
              className="activity-item"
              key={activity._id || activity.id || index}
            >
              <div className="activity-icon">✦</div>

              <div className="activity-content">
                <h3>{getActivityTitle(activity)}</h3>
                <p>{getActivityDescription(activity)}</p>
                <span>{formatDate(activity.createdAt || activity.date)}</span>
              </div>

              <div className="activity-status">Recorded</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Activity;
