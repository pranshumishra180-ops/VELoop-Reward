
import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/AdminAchievements.css";

export default function AdminAchievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    reward: "",
    requiredXP: "",
  });

  const fetchAchievements = async () => {
    try {
      const response = await API.get("/admin/achievements");
      const data =
        response.data.achievements ||
        response.data.data ||
        response.data;

      setAchievements(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load achievements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.name.trim() || !form.description.trim()) {
      setError("Please enter achievement name and description.");
      return;
    }

    try {
      setSubmitting(true);

      await API.post("/admin/achievements", {
        name: form.name.trim(),
        description: form.description.trim(),
        reward: Number(form.reward) || 0,
        requiredXP: Number(form.requiredXP) || 0,
      });

      setMessage("Achievement created successfully!");
      setForm({
        name: "",
        description: "",
        reward: "",
        requiredXP: "",
      });

      await fetchAchievements();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create achievement.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this achievement?")) return;

    try {
      setError("");
      setMessage("");
      await API.delete(`/admin/achievements/${id}`);
      setMessage("Achievement deleted successfully!");
      await fetchAchievements();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete achievement.");
    }
  };

  if (loading) {
    return <div className="admin-achievements-page">Loading achievements...</div>;
  }

  return (
    <div className="admin-achievements-page">
      <header className="admin-achievements-header">
        <div>
          <h1>Achievements Management 🏆</h1>
          <p>Create and manage rewards for user achievements.</p>
        </div>
      </header>

      {message && <div className="admin-achievements-success">{message}</div>}
      {error && <div className="admin-achievements-error">{error}</div>}

      <section className="admin-achievements-form-card">
        <h2>Create Achievement</h2>

        <form onSubmit={handleSubmit}>
          <div className="admin-achievements-field">
            <label>Achievement Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. First Login"
              required
            />
          </div>

          <div className="admin-achievements-field">
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe the achievement"
              rows="3"
              required
            />
          </div>

          <div className="admin-achievements-row">
            <div className="admin-achievements-field">
              <label>Reward</label>
              <input
                type="number"
                min="0"
                value={form.reward}
                onChange={(e) => setForm({ ...form, reward: e.target.value })}
                placeholder="Reward amount"
              />
            </div>

            <div className="admin-achievements-field">
              <label>Required XP</label>
              <input
                type="number"
                min="0"
                value={form.requiredXP}
                onChange={(e) =>
                  setForm({ ...form, requiredXP: e.target.value })
                }
                placeholder="Required XP"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Achievement"}
          </button>
        </form>
      </section>

      <section className="admin-achievements-list-card">
        <h2>Existing Achievements ({achievements.length})</h2>

        {achievements.length === 0 ? (
          <p className="admin-achievements-empty">No achievements found.</p>
        ) : (
          <div className="admin-achievements-grid">
            {achievements.map((item) => (
              <article className="admin-achievement-card" key={item._id}>
                <span className="admin-achievement-icon">🏅</span>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="admin-achievement-meta">
                  <span>Reward: {item.reward ?? 0}</span>
                  <span>XP: {item.requiredXP ?? 0}</span>
                </div>
                <button
                  className="admin-achievement-delete"
                  onClick={() => handleDelete(item._id)}
                >
                  Delete
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
