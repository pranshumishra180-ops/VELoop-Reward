
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "../styles/Rewards.css";

function Rewards() {
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [level, setLevel] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchRewards = async () => {
      try {
        const results = await Promise.allSettled([
          API.get("/profile/rewards"),
          API.get("/profile/level-progress"),
          API.get("/profile/available-achievements"),
          API.get("/profile/achievements"),
        ]);

        const extractData = (result) => {
          if (result.status !== "fulfilled") return null;
          const response = result.value.data;
          return response.data || response;
        };

        const summaryData = extractData(results[0]);
        const levelData = extractData(results[1]);
        const availableData = extractData(results[2]);
        const earnedData = extractData(results[3]);

        if (summaryData) {
          setSummary(
            summaryData.summary ||
            summaryData.rewards ||
            summaryData
          );
        }

        if (levelData) {
          setLevel(
            levelData.progress ||
            levelData.levelProgress ||
            levelData
          );
        }

        const available = Array.isArray(availableData)
          ? availableData
          : availableData?.achievements || [];

        const earned = Array.isArray(earnedData)
          ? earnedData
          : earnedData?.achievements || [];

        const combined = [
          ...earned,
          ...available.filter(
            (item) =>
              !earned.some(
                (earnedItem) => earnedItem._id === item._id
              )
          ),
        ];

        setAchievements(combined);

        if (results.every((item) => item.status === "rejected")) {
          setError("Unable to load rewards information.");
        }
      } catch (err) {
        setError("Something went wrong while loading rewards.");
      } finally {
        setLoading(false);
      }
    };

    fetchRewards();
  }, [navigate]);

  if (loading) {
    return (
      <div className="dashboard">
        <h2>Loading Your Rewards...</h2>
      </div>
    );
  }

  const getNumber = (...values) => {
    const value = values.find(
      (item) => typeof item === "number"
    );
    return value ?? 0;
  };

  const currentXP = getNumber(
    level?.currentXP,
    level?.xp,
    summary?.XP,
    summary?.xp
  );

  const currentLevel =
    level?.currentLevel ||
    level?.level ||
    summary?.level ||
    "Beginner";

  const progress = Math.min(
    100,
    Math.max(
      0,
      getNumber(level?.progress, level?.progressPercentage)
    )
  );

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>My Rewards 🎁</h1>
          <p>Track your rewards, levels and achievements</p>
        </div>

        <button onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="dashboard-content">
        <h2>Rewards Overview</h2>

        <div className="wallet-grid">
          <div className="dashboard-card">
            <h3>Total XP</h3>
            <p>{currentXP}</p>
          </div>

          <div className="dashboard-card">
            <h3>Current Level</h3>
            <p>{currentLevel}</p>
          </div>

          <div className="dashboard-card">
            <h3>Achievements</h3>
            <p>{achievements.length}</p>
          </div>

          <div className="dashboard-card">
            <h3>VEs Earned</h3>
            <p>{getNumber(summary?.VEs, summary?.totalVEs)}</p>
          </div>
        </div>

        <h2>Level Progress</h2>

        <div className="dashboard-card reward-progress-card">
          <div className="progress-heading">
            <div>
              <h3>{currentLevel}</h3>
              <p>{currentXP} XP earned</p>
            </div>
            <strong>{progress}%</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="progress-note">
            Keep earning XP to reach your next level!
          </p>
        </div>

        <h2>My Achievements 🏆</h2>

        {achievements.length === 0 ? (
          <div className="dashboard-card">
            <p>No achievements available yet.</p>
          </div>
        ) : (
          <div className="achievement-grid">
            {achievements.map((item, index) => (
              <div
                className="dashboard-card achievement-card"
                key={item._id || index}
              >
                <div className="achievement-icon">🏆</div>

                <h3>
                  {item.title || item.name || "Achievement"}
                </h3>

                <p>
                  {item.description ||
                    "Keep working towards this achievement."}
                </p>

                <span className="achievement-status">
                  {item.isCompleted || item.unlockedAt
                    ? "Unlocked"
                    : "In Progress"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Rewards;
