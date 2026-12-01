
import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/AdminLevels.css";

export default function AdminLevels() {
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    level: "",
    requiredXP: "",
  });

  const fetchLevels = async () => {
    try {
      const response = await API.get("/admin/levels");
      const data = response.data.levels || response.data.data || response.data;
      setLevels(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load levels.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLevels();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.name.trim() || Number(form.level) < 1 || Number(form.requiredXP) < 0) {
      setError("Please enter valid level details.");
      return;
    }

    try {
      setSubmitting(true);

      await API.post("/admin/levels", {
        name: form.name.trim(),
        level: Number(form.level),
        requiredXP: Number(form.requiredXP),
      });

      setMessage("Level created successfully!");
      setForm({ name: "", level: "", requiredXP: "" });
      await fetchLevels();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create level.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this level?")) return;

    try {
      setError("");
      setMessage("");
      await API.delete(`/admin/levels/${id}`);
      setMessage("Level deleted successfully!");
      await fetchLevels();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete level.");
    }
  };

  if (loading) return <div className="admin-levels-page">Loading levels...</div>;

  return (
    <div className="admin-levels-page">
      <header className="admin-levels-header">
        <div>
          <h1>Levels Management 🏆</h1>
          <p>Create and manage user experience levels.</p>
        </div>
      </header>

      {message && <div className="admin-levels-success">{message}</div>}
      {error && <div className="admin-levels-error">{error}</div>}

      <section className="admin-levels-form-card">
        <h2>Create New Level</h2>

        <form onSubmit={handleSubmit}>
          <div className="admin-levels-form-grid">
            <div className="admin-levels-field">
              <label>Level Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Bronze"
                required
              />
            </div>

            <div className="admin-levels-field">
              <label>Level Number</label>
              <input
                type="number"
                min="1"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                placeholder="e.g. 1"
                required
              />
            </div>

            <div className="admin-levels-field">
              <label>Required XP</label>
              <input
                type="number"
                min="0"
                value={form.requiredXP}
                onChange={(e) => setForm({ ...form, requiredXP: e.target.value })}
                placeholder="e.g. 100"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Level"}
          </button>
        </form>
      </section>

      <section className="admin-levels-list-card">
        <h2>Existing Levels ({levels.length})</h2>

        {levels.length === 0 ? (
          <p className="admin-levels-empty">No levels found.</p>
        ) : (
          <div className="admin-levels-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Level</th>
                  <th>Name</th>
                  <th>Required XP</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {levels.map((item) => (
                  <tr key={item._id}>
                    <td>{item.level ?? "—"}</td>
                    <td>{item.name || "—"}</td>
                    <td>{item.requiredXP ?? item.xpRequired ?? 0}</td>
                    <td>
                      <button
                        className="admin-levels-delete"
                        onClick={() => handleDelete(item._id)}
                      >
                        Delete
                      </button>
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
