
import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import "./App.css";

import DashboardMetrics from "./DashboardMetrics";
import ThreatAnalytics from "./ThreatAnalytics";
import AlertsTable from "./AlertsTable";
import EventsTable from "./EventsTable";
import AlertDetails from "./AlertDetails";

import {
  getCurrentUser,
  login,
  logout,
} from "./api";


// Reusable SVG icon component
function AppIcon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    overview: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="5" rx="2" />
        <rect x="13" y="10" width="8" height="11" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
      </>
    ),
    alerts: (
      <>
        <path d="M12 3 22 20H2L12 3Z" />
        <path d="M12 9v5" />
        <path d="M12 17h.01" />
      </>
    ),
    events: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    analytics: (
      <>
        <path d="M4 19V5M4 19h17" />
        <path d="m7 15 4-5 3 2 5-7" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5" />
        <path d="M15 12H3" />
        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
      </>
    ),
  };

  return <svg {...common}>{paths[name]}</svg>;
}


// SentinelX shield branding
function SentinelLogo() {
  return (
    <svg
      viewBox="0 0 64 72"
      className="sentinel-shield"
      aria-hidden="true"
    >
      <path
        d="M32 3 57 13v19c0 17-10 28-25 36C17 60 7 49 7 32V13L32 3Z"
        fill="#087bdc"
        stroke="#39c5ff"
        strokeWidth="3"
      />
      <path
        d="M32 12 49 19v13c0 12-6 20-17 27-11-7-17-15-17-27V19l17-7Z"
        fill="#123c70"
        stroke="#75d8ff"
        strokeWidth="1.5"
      />
      <text
        x="32"
        y="43"
        textAnchor="middle"
        fontSize="27"
        fontWeight="800"
        fill="#ffffff"
      >
        S
      </text>
    </svg>
  );
}


function AlertInvestigation({ onClose, onUpdated }) {
  const { alertId } = useParams();

  return (
    <AlertDetails
      alertId={Number(alertId)}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  );
}


// Login screen
function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await onLogin(username.trim(), password);
    } catch {
      setError("Invalid username or password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-brand-icon">
          <SentinelLogo />
        </div>

        <h1>SentinelX</h1>

        <p className="login-subtitle">
          Security monitoring workspace
        </p>

        <label htmlFor="username">Username</label>

        <input
          id="username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Enter your username"
          autoComplete="username"
          required
        />

        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="login-button"
          type="submit"
          disabled={loading || !username.trim() || !password}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="login-footer">
          SentinelX Security Platform
        </p>
      </form>
    </div>
  );
}


// Main application
function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [refreshKey, setRefreshKey] = useState(0);
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  // Restore an existing Django session.
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const currentUser = await getCurrentUser();

        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // Authenticate user.
  async function handleLogin(username, password) {
    const result = await login(username, password);

    setUser(result.user);
    navigate("/", { replace: true });
  }

  // End Django session.
  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      await logout();

      setUser(null);
      navigate("/", { replace: true });
    } catch {
      setLogoutError("Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const navigationItems = [
    {
      label: "Overview",
      path: "/",
      icon: "overview",
    },
    {
      label: "Security Alerts",
      path: "/alerts",
      icon: "alerts",
    },
    {
      label: "Security Events",
      path: "/events",
      icon: "events",
    },
    {
      label: "Analytics",
      path: "/analytics",
      icon: "analytics",
    },
  ];

  const activePage = location.pathname.startsWith("/alerts")
    ? "Security Alerts"
    : location.pathname === "/events"
      ? "Security Events"
      : location.pathname === "/analytics"
        ? "Analytics"
        : "Overview";

  const isInvestigating = /^\/alerts\/\d+$/.test(
    location.pathname
  );

  function handleSelectAlert(alertId) {
    navigate(`/alerts/${alertId}`);
  }

  function handleCloseAlertDetails() {
    navigate("/alerts");
  }

  function handleAlertUpdated() {
    setRefreshKey((previousKey) => previousKey + 1);
  }

  function handlePageChange(page) {
    const selectedItem = navigationItems.find(
      (item) => item.label === page
    );

    if (selectedItem) {
      navigate(selectedItem.path);
    }
  }

  // Authentication loading screen.
  if (checkingSession) {
    return (
      <div className="auth-loading">
        <SentinelLogo />
        <span>Checking your session...</span>
      </div>
    );
  }

  // Protect dashboard routes.
  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <SentinelLogo />
          </div>

          <div className="brand-text">
            <h2>SentinelX</h2>
            <span>THREAT INTELLIGENCE</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <nav className="sidebar-nav">
            {navigationItems.map((item) => (
              <button
                key={item.path}
                className={`nav-item ${
                  activePage === item.label ? "active" : ""
                }`}
                onClick={() => handlePageChange(item.label)}
                aria-current={
                  activePage === item.label ? "page" : undefined
                }
              >
                <span className="nav-icon">
                  <AppIcon name={item.icon} size={19} />
                </span>

                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Sidebar system status */}
        <div className="sidebar-footer">
          <div className="sidebar-status-heading">
            <span className="status-indicator"></span>
            <span>System Status</span>
          </div>

          <strong>Monitoring active</strong>

          <div className="sidebar-status-caption">
            SentinelX monitoring workspace
          </div>
        </div>

      </aside>


      {/* Main content */}
      <main className="main-content">

        {/* Top navigation bar */}
        <header className="topbar">

          <div className="topbar-heading">
            <h3>
              {isInvestigating
                ? "Alert Investigation"
                : activePage}
            </h3>

            <p>SentinelX v1.0</p>
          </div>

          <div className="topbar-actions">

            <div className="topbar-monitoring">
              <span className="status-indicator"></span>
              <span>Monitoring active</span>
            </div>

            <div className="topbar-divider"></div>

            <div className="topbar-user">
              <span className="user-avatar">
                <AppIcon name="user" size={21} />
              </span>

              <span className="username-label">
                {user.username}
              </span>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <AppIcon name="logout" size={17} />

              <span>
                {loggingOut ? "Signing out..." : "Logout"}
              </span>
            </button>

          </div>

        </header>


        {logoutError && (
          <p className="login-error" role="alert">
            {logoutError}
          </p>
        )}


        <div className="page-content">

          <div className="breadcrumb">
            Workspace /{" "}
            <strong>
              {isInvestigating
                ? "Alert Investigation"
                : activePage}
            </strong>
          </div>


          <Routes>

            {/* Dashboard */}
            <Route
              path="/"
              element={
                <div className="dashboard-page">

                  <DashboardMetrics
                    key={`metrics-${refreshKey}`}
                  />

                  <ThreatAnalytics
                    key={`analytics-${refreshKey}`}
                  />

                  {/* Recent tables side by side */}
                  <section className="recent-data-grid">

                    <section className="panel table-panel">

                      <div className="panel-heading">
                        <div className="table-heading-title">
                          <span className="table-heading-icon alert-heading-icon">
                            <AppIcon name="alerts" size={21} />
                          </span>

                          <div>
                            <h3>Recent Security Alerts</h3>
                            <p>
                              Latest detected security threats
                            </p>
                          </div>
                        </div>

                        <button
                          className="view-all-button"
                          onClick={() =>
                            handlePageChange("Security Alerts")
                          }
                        >
                          View all →
                        </button>
                      </div>

                      <AlertsTable
                        key={`overview-alerts-${refreshKey}`}
                        limit={3}
                        onSelectAlert={handleSelectAlert}
                      />

                    </section>


                    <section className="panel table-panel">

                      <div className="panel-heading">
                        <div className="table-heading-title">
                          <span className="table-heading-icon event-heading-icon">
                            <AppIcon name="events" size={21} />
                          </span>

                          <div>
                            <h3>Recent Security Events</h3>
                            <p>
                              Latest recorded system activity
                            </p>
                          </div>
                        </div>

                        <button
                          className="view-all-button"
                          onClick={() =>
                            handlePageChange("Security Events")
                          }
                        >
                          View all →
                        </button>
                      </div>

                      <EventsTable limit={3} />

                    </section>

                  </section>

                </div>
              }
            />


            {/* Security Alerts */}
            <Route
              path="/alerts"
              element={
                <section className="panel table-panel">

                  <div className="panel-heading">
                    <div>
                      <h3>Security Alerts</h3>
                      <p>
                        Detected threats requiring attention
                      </p>
                    </div>
                  </div>

                  <AlertsTable
                    key={`all-alerts-${refreshKey}`}
                    onSelectAlert={handleSelectAlert}
                  />

                </section>
              }
            />


            {/* Alert Investigation */}
            <Route
              path="/alerts/:alertId"
              element={
                <AlertInvestigation
                  onClose={handleCloseAlertDetails}
                  onUpdated={handleAlertUpdated}
                />
              }
            />


            {/* Security Events */}
            <Route
              path="/events"
              element={
                <section className="panel table-panel">

                  <div className="panel-heading">
                    <div>
                      <h3>Security Events</h3>
                      <p>
                        Recorded security activity from monitored systems
                      </p>
                    </div>
                  </div>

                  <EventsTable />

                </section>
              }
            />


            {/* Analytics */}
            <Route
              path="/analytics"
              element={
                <ThreatAnalytics
                  key={`full-analytics-${refreshKey}`}
                />
              }
            />


            {/* Unknown routes */}
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </div>


        <footer className="app-footer">
          SentinelX Security Platform
        </footer>

      </main>

    </div>
  );
}

export default App;
