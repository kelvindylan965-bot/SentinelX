
import { useEffect, useState } from "react";
import { getAnalytics } from "./api";

function DashboardMetrics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const data = await getAnalytics();
        setAnalytics(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return <p>Loading security analytics...</p>;
  }

  if (error) {
    return <p className="error-message">Analytics error: {error}</p>;
  }

  return (
    <section className="stats-grid">
      <StatCard
        label="Total Events"
        value={analytics.total_events}
        detail="Recorded security events"
        symbol="E"
      />

      <StatCard
        label="Total Alerts"
        value={analytics.total_alerts}
        detail="Detected security threats"
        symbol="A"
      />

      <StatCard
        label="Unresolved Alerts"
        value={analytics.unresolved_alerts}
        detail="Require investigation"
        symbol="!"
        highlight
      />

      <StatCard
        label="Resolution Rate"
        value={`${analytics.resolution_rate}%`}
        detail="Alerts successfully resolved"
        symbol="%"
      />
    </section>
  );
}

function StatCard({ label, value, detail, symbol, highlight }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className={`stat-symbol ${highlight ? "warning" : ""}`}>
          {symbol}
        </div>
      </div>

      <h2>{value}</h2>
      <p>{detail}</p>
    </div>
  );
}

export default DashboardMetrics;
