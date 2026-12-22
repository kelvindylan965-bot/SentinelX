import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { getAnalytics } from "./api";
import "./ThreatAnalytics.css";

const CHART_COLORS = [
  "#2563eb",
  "#14b8a6",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
];

function formatLabel(value) {
  return String(value || "")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function toChartData(data) {
  if (!data) return [];

  if (Array.isArray(data)) {
    return data.map((item) => ({
      name: formatLabel(
        item.name ||
        item.label ||
        item.alert_type ||
        item.level ||
        "Other"
      ),
      value: Number(item.value ?? item.count ?? 0),
    }));
  }

  return Object.entries(data).map(([name, value]) => ({
    name: formatLabel(name),
    value: Number(
      typeof value === "object"
        ? value.count ?? value.value ?? 0
        : value
    ),
  }));
}

function StatCard({ label, value, description, className = "" }) {
  return (
    <div className={`analytics-stat-card ${className}`}>
      <p className="analytics-stat-label">{label}</p>
      <h3 className="analytics-stat-value">{value}</h3>
      <p className="analytics-stat-description">{description}</p>
    </div>
  );
}

function AnalyticsChartCard({ title, subtitle, children }) {
  return (
    <section className="analytics-chart-card">
      <div className="analytics-chart-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>

        <span className="chart-heading-mark">●</span>
      </div>

      <div className="analytics-chart-area">
        {children}
      </div>
    </section>
  );
}

function EmptyChart() {
  return (
    <div className="analytics-empty">
      No analytics data available yet.
    </div>
  );
}

function ThreatAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadAnalytics() {
      try {
        setLoading(true);
        setError("");

        const data = await getAnalytics();

        if (isMounted) {
          setAnalytics(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Unable to load analytics."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="analytics-section">
        <div className="analytics-loading">
          <div className="analytics-spinner" />
          <p>Loading security analytics...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="analytics-section">
        <div className="analytics-error">
          <strong>Analytics unavailable</strong>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (!analytics) {
    return null;
  }

  // Prepare chart data and assign individual colours.
  const threatData = toChartData(
    analytics.threat_distribution
  ).map((item, index) => ({
    ...item,
    fill: CHART_COLORS[index % CHART_COLORS.length],
  }));

  const severityData = toChartData(
    analytics.severity_distribution
  );

  const eventData = toChartData(
    analytics.event_level_distribution
  );

  const statusData = [
    {
      name: "Resolved",
      value: Number(analytics.resolved_alerts || 0),
      fill: "#16a36a",
    },
    {
      name: "Unresolved",
      value: Number(analytics.unresolved_alerts || 0),
      fill: "#ef4444",
    },
  ];

  // Summary statistics.
  const totalAlerts = Number(
    analytics.total_alerts ??
    analytics.alert_count ??
    (statusData[0].value + statusData[1].value)
  );

  const totalEvents = Number(
    analytics.total_events ??
    analytics.event_count ??
    0
  );

  const resolutionRate = Number(
    analytics.resolution_rate || 0
  );

  // Frequently recorded IP addresses.
  const topIPs = Array.isArray(analytics.top_source_ips)
    ? analytics.top_source_ips
    : [];

  // Frequently targeted usernames.
  const topUsers = Array.isArray(
    analytics.top_targeted_users
  )
    ? analytics.top_targeted_users
    : Array.isArray(analytics.top_users)
      ? analytics.top_users
      : [];

  return (
    <section className="analytics-section">

      {/* Analytics heading */}
      <div className="analytics-heading">
        <div>
          <h2>Security Analytics</h2>
          <p>
            An overview of detected threats and security events.
          </p>
        </div>

        <div className="analytics-live-status">
          <span className="live-dot" />
          LIVE DATA
        </div>
      </div>


      {/* Overview statistics */}
      <div className="analytics-overview">

        <StatCard
          label="Total Security Alerts"
          value={totalAlerts}
          description="Recorded alerts"
          className="stat-blue"
        />

        <StatCard
          label="Security Events"
          value={totalEvents}
          description="Recorded events"
          className="stat-purple"
        />

        <StatCard
          label="Resolved Alerts"
          value={analytics.resolved_alerts ?? 0}
          description="Successfully resolved"
          className="stat-green"
        />

        <StatCard
          label="Resolution Rate"
          value={`${resolutionRate}%`}
          description="Alerts resolved"
          className="stat-orange"
        />

      </div>


      {/* Charts */}
      <div className="analytics-chart-grid">

        {/* Threat Distribution */}
        <AnalyticsChartCard
          title="Threat Distribution"
          subtitle="Breakdown by detected threat type"
        >
          {threatData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={threatData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                />

                <Tooltip />
                <Legend
                  verticalAlign="bottom"
                  height={35}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </AnalyticsChartCard>


        {/* Alert Severity */}
        <AnalyticsChartCard
          title="Alert Severity"
          subtitle="Distribution of alert severity levels"
        >
          {severityData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={severityData}
                margin={{
                  top: 10,
                  right: 10,
                  left: -18,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf1f6"
                />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip />

                <Bar
                  dataKey="value"
                  name="Alerts"
                  fill="#2563eb"
                  radius={[5, 5, 0, 0]}
                  barSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </AnalyticsChartCard>


        {/* Incident Status */}
        <AnalyticsChartCard
          title="Incident Status"
          subtitle="Resolved compared with unresolved alerts"
        >
          {statusData.some((item) => item.value > 0) ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                />

                <Tooltip />

                <Legend
                  verticalAlign="bottom"
                  height={35}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </AnalyticsChartCard>


        {/* Event Levels */}
        <AnalyticsChartCard
          title="Event Levels"
          subtitle="Distribution of recorded security events"
        >
          {eventData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={eventData}
                margin={{
                  top: 10,
                  right: 10,
                  left: -18,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf1f6"
                />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip />

                <Bar
                  dataKey="value"
                  name="Events"
                  fill="#8b5cf6"
                  radius={[5, 5, 0, 0]}
                  barSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </AnalyticsChartCard>

      </div>


      {/* Source IPs and targeted users */}
      <div className="analytics-lists-grid">

        {/* Top Source IPs */}
        <div className="analytics-list-card">
          <div className="analytics-list-heading">
            <div>
              <h3>Top Source IP Addresses</h3>
              <p>Most frequently recorded sources</p>
            </div>
          </div>

          {topIPs.length > 0 ? (
            <div className="analytics-list">
              {topIPs.slice(0, 5).map((item, index) => (
                <div
                  className="analytics-list-row"
                  key={
                    item.source_ip ||
                    item.ip ||
                    index
                  }
                >
                  <span className="analytics-list-rank">
                    {index + 1}
                  </span>

                  <span className="analytics-list-name">
                    {item.source_ip || item.ip || "Unknown"}
                  </span>

                  <strong>
                    {item.count ?? item.total ?? 0}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyChart />
          )}
        </div>


        {/* Targeted Users */}
        <div className="analytics-list-card">
          <div className="analytics-list-heading">
            <div>
              <h3>Frequently Targeted Users</h3>
              <p>
                Users appearing in recorded security events
              </p>
            </div>
          </div>

          {topUsers.length > 0 ? (
            <div className="analytics-list">
              {topUsers.slice(0, 5).map((item, index) => (
                <div
                  className="analytics-list-row"
                  key={
                    item.username ||
                    item.user ||
                    index
                  }
                >
                  <span className="analytics-list-rank">
                    {index + 1}
                  </span>

                  <span className="analytics-list-name">
                    {item.username || item.user || "Unknown"}
                  </span>

                  <strong>
                    {item.count ?? item.total ?? 0}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyChart />
          )}
        </div>

      </div>

    </section>
  );
}

export default ThreatAnalytics;