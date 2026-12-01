
import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import API from "./api/axios";
import Profile from "./pages/Profile";
import Security from "./pages/Security";
import Rewards from "./pages/Rewards";
import Referrals from "./pages/Referrals";
import AdminDashboard from "./pages/AdminDashboard";
import Activity from "./pages/Activity";
import AdminWallet from "./pages/AdminWallet";
import AdminLevels from "./pages/AdminLevels";
import AdminAchievements from "./pages/AdminAchievements";
import AdminWithdrawals from "./pages/AdminWithdrawals";

import Wallet from "./pages/Wallet";
import Withdrawals from "./pages/Withdrawals";

import "./App.css";

// =====================================
// HELPER: GET SAVED USER
// =====================================

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

// =====================================
// CELEBRATION COMPONENT
// =====================================

function Celebration({ active }) {
  const particles = [
    "🎉", "🎊", "✨", "🎈", "⭐",
    "🎊", "🎉", "✨", "🎈", "⭐",
    "🎉", "🎊", "✨", "🎈", "⭐",
    "🎊", "🎉", "⭐", "✨", "🎈",
    "🎉", "🎊", "✨", "⭐", "🎈",
  ];

  if (!active) return null;

  return (
    <div className="celebration-overlay">
      {particles.map((item, index) => (
        <span
          key={index}
          className="celebration-particle"
          style={{
            left: `${(index * 37) % 100}%`,
            animationDelay: `${(index % 8) * 0.12}s`,
            fontSize: `${20 + (index % 4) * 7}px`,
          }}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

// =====================================
// LOGIN COMPONENT
// =====================================

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", form);
      const { token, user } = response.data;

      if (!token) {
        throw new Error("Login response did not contain a token.");
      }

      localStorage.setItem("token", token);

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      setCelebrate(true);

      setTimeout(() => {
        navigate("/dashboard");
      }, 1800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Celebration active={celebrate} />

      <div className="auth-card">
        <h1>VELOOP</h1>

        <p className="subtitle">
          Welcome back! Login to your account.
        </p>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={loading || celebrate}
          >
            {loading
              ? "Logging in..."
              : celebrate
              ? "Login Successful 🎉"
              : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <span onClick={() => navigate("/register")}>
            Register
          </span>
        </p>
      </div>
    </div>
  );
}

// =====================================
// REGISTER COMPONENT
// =====================================

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await API.post("/auth/register", form);

      setCelebrate(true);

      setTimeout(() => {
        navigate("/login");
      }, 1800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Celebration active={celebrate} />

      <div className="auth-card">
        <h1>VELOOP</h1>

        <p className="subtitle">
          Create your account
        </p>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={loading || celebrate}
          >
            {loading
              ? "Creating account..."
              : celebrate
              ? "Registration Successful 🎉"
              : "Register"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <span onClick={() => navigate("/login")}>
            Login
          </span>
        </p>
      </div>
    </div>
  );
}

// =====================================
// DASHBOARD COMPONENT
// =====================================

function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const savedUser = getSavedUser();

  const userRole = (
    profile?.role || savedUser?.role || "user"
  ).toLowerCase();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const loadDashboard = async () => {
      try {
        const results = await Promise.allSettled([
          API.get("/profile/me"),
          API.get("/wallet/me"),
        ]);

        if (results[0].status === "fulfilled") {
          const response = results[0].value.data;

          const data =
            response.data ||
            response.profile ||
            response.user ||
            response;

          const user =
            data.user ||
            data.profile ||
            data;

          setProfile(user);

          localStorage.setItem(
            "user",
            JSON.stringify({
              ...getSavedUser(),
              ...user,
            })
          );
        }

        if (results[1].status === "fulfilled") {
          const response = results[1].value.data;

          const data =
            response.data ||
            response.wallet ||
            response;

          setWallet(data.wallet || data);
        }

        if (
          results[0].status === "rejected" &&
          results[1].status === "rejected"
        ) {
          setError(
            "Unable to load dashboard. Please try again."
          );
        }
      } catch {
        setError(
          "Something went wrong while loading dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  if (loading) {
    return (
      <div className="dashboard">
        <h2>Loading Dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>VELOOP Rewards</h1>

          <p>
            Welcome,{" "}
            {profile?.name || savedUser?.name || "User"}!
          </p>
        </div>

        <div className="dashboard-actions">
          <button onClick={() => navigate("/profile")}>
            Manage Profile
          </button>

          <button onClick={() => navigate("/security")}>
            Account Security
          </button>

          <button onClick={() => navigate("/rewards")}>
            My Rewards
          </button>

          <button onClick={() => navigate("/referrals")}>
            My Referrals 🤝
          </button>

          <button onClick={() => navigate("/activity")}>
            Activity History 📋
          </button>
          <button onClick={() => navigate("/wallet")}>My Wallet 💎</button>

          <button onClick={() => navigate("/withdrawals")}>
            My Withdrawals 💰
          </button>

          {userRole === "admin" && (
            <button onClick={() => navigate("/admin")}>
              Admin Dashboard 🛡️
            </button>
          
          )}
          <button onClick={() => navigate("/admin-wallet")}>
  Wallet Management 💎
</button>
<button onClick={() => navigate("/admin-levels")}>
  Levels Management 🏆
</button>
<button onClick={() => navigate("/admin-achievements")}>
  Achievements Management 🏅
</button>
<button onClick={() => navigate("/admin-withdrawals")}>
  Withdrawal Management 💰
</button>

          <button onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="dashboard-content">
        <h2>My Profile</h2>

        <div className="dashboard-card">
          <p>
            <strong>Name:</strong>{" "}
            {profile?.name || savedUser?.name || "N/A"}
          </p>

          <p>
            <strong>Email:</strong>{" "}
            {profile?.email || savedUser?.email || "N/A"}
          </p>

          <p>
            <strong>Phone:</strong>{" "}
            {profile?.phone || "Not added"}
          </p>

          <p>
            <strong>Role:</strong>{" "}
            {profile?.role || savedUser?.role || "User"}
          </p>
        </div>

        <h2>My Wallet</h2>

        <div className="wallet-grid">
          <div className="dashboard-card">
            <h3>VEs</h3>
            <p>{wallet?.VEs ?? 0}</p>
          </div>

          <div className="dashboard-card">
            <h3>SVEs</h3>
            <p>{wallet?.SVEs ?? 0}</p>
          </div>

          <div className="dashboard-card">
            <h3>Gems</h3>
            <p>{wallet?.gems ?? 0}</p>
          </div>

          <div className="dashboard-card">
            <h3>Tokens</h3>
            <p>{wallet?.tokens ?? 0}</p>
          </div>

          <div className="dashboard-card">
            <h3>XP</h3>
            <p>{wallet?.XP ?? 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// =====================================
// ADMIN ROUTE PROTECTION
// =====================================

function AdminRoute() {
  const token = localStorage.getItem("token");
  const user = getSavedUser();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role?.toLowerCase() !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <AdminDashboard />;
}

// =====================================
// MAIN APP COMPONENT
// =====================================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/security"
          element={<Security />}
        />

        <Route
          path="/rewards"
          element={<Rewards />}
        />

        <Route
          path="/referrals"
          element={<Referrals />}
        />

        <Route
          path="/activity"
          element={<Activity />}
        />

        <Route
          path="/withdrawals"
          element={<Withdrawals />}
        />

        <Route
          path="/admin"
          element={<AdminRoute />}
        />
        <Route
  path="/admin-levels"
  element={
    <AdminRoute>
      <AdminLevels />
    </AdminRoute>
  }
/>
<Route
  path="/admin-achievements"
  element={
    <AdminRoute>
      <AdminAchievements />
    </AdminRoute>
  }
/>
<Route
  path="/admin-withdrawals"
  element={
    <AdminRoute>
      <AdminWithdrawals />
    </AdminRoute>
  }
/>
        <Route path="/wallet" element={<Wallet />} />

        <Route
  path="/admin-wallet"
  element={
    <AdminRoute>
      <AdminWallet />
    </AdminRoute>
  }
/>

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
