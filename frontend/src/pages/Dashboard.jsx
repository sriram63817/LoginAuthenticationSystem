
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api/auth";
const TIMEOUT = 30;

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remaining, setRemaining] = useState(TIMEOUT);

  const logout = useCallback(async () => {
    try {
      await fetch(`${API}/logout`, {
        method: "POST",
        credentials: "include"
      });
    } catch {
      // Navigate even if logout request fails
    }

    navigate("/login", { replace: true });
  }, [navigate]);

  // Get logged-in user
  useEffect(() => {
    const getDashboard = async () => {
      try {
        const response = await fetch(`${API}/dashboard`, {
          credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
          navigate("/login", { replace: true });
          return;
        }

        setUser(data.user);
      } catch {
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    getDashboard();
  }, [navigate]);

  // Countdown Timer
  useEffect(() => {
    if (loading || !user) return;

    const timer = setInterval(() => {
      setRemaining((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, user]);

  // Automatic Logout
  useEffect(() => {
    if (remaining === 0 && user) {
      logout();
    }
  }, [remaining, user, logout]);

  // Reset timer on user activity
  useEffect(() => {
    if (!user) return;

    const resetTimer = () => {
      setRemaining(TIMEOUT);
    };

    const events = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
      "touchstart"
    ];

    events.forEach((event) => {
      window.addEventListener(event, resetTimer);
    });

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [user]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (loading) {
    return <div className="loading">Loading Dashboard...</div>;
  }

  if (!user) return null;

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <div>
          <h1>My Dashboard</h1>
          <p>User Authentication System</p>
        </div>

        <span className="active-badge">
          ● Active
        </span>
      </header>

      <main className="dashboard-content">

        <section className="timer-card">
          <div className="timer-heading">
            <span>⏱️</span>
            <h2>Session Remaining Time</h2>
          </div>

          <div className={`countdown ${
            remaining <= 10 ? "timer-warning" : ""
          }`}>
            {formatTime(remaining)}
          </div>

          <p>
            Your session will expire after inactivity.
          </p>

          <div className="timer-track">
            <div
              className="timer-progress"
              style={{ width: `${(remaining / TIMEOUT) * 100}%` }}
            />
          </div>
        </section>

        <section className="profile-card">
          <div className="profile-top">
            <div className="profile-icon">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2>Welcome, {user.name}!</h2>
              <p>Account Overview</p>
            </div>
          </div>

          <div className="profile-details">
            <div className="detail-item">
              <span>Full Name</span>
              <strong>{user.name}</strong>
            </div>

            <div className="detail-item">
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>

            <div className="detail-item">
              <span>Account Status</span>
              <strong className="status-text">
                ● Logged In
              </strong>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            Logout
          </button>
        </section>

      </main>

      <footer className="dashboard-footer">
        Secure User Authentication System
      </footer>

    </div>
  );
}

export default Dashboard;
