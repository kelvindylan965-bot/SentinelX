
import { useEffect, useState } from "react";
import { getAlerts } from "./api";

function AlertsTable({ limit, onSelectAlert }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  // Fetch alerts when filters or page change.
  useEffect(() => {
    let active = true;

    async function loadAlerts() {
      try {
        setLoading(true);
        setError("");

        const data = await getAlerts({
          search: searchTerm,
          severity: severityFilter,
          status: statusFilter,
          type: typeFilter,
          page: currentPage,
          pageSize: limit || 5,
        });

        if (!active) return;

        const alertData = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : [];

        setAlerts(alertData);
        setTotalCount(data?.count ?? alertData.length);
        setHasNext(Boolean(data?.next));
        setHasPrevious(Boolean(data?.previous));
      } catch (err) {
        if (!active) return;

        console.error("ALERT LOADING ERROR:", err);
        setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    // Avoid sending a request on every search keystroke.
    const timeoutId = setTimeout(loadAlerts, 300);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [
    searchTerm,
    severityFilter,
    statusFilter,
    typeFilter,
    currentPage,
    limit,
  ]);

  function changeFilter(setter, value) {
    setter(value);
    setCurrentPage(1);
  }

  function clearFilters() {
    setSearchTerm("");
    setSeverityFilter("ALL");
    setStatusFilter("ALL");
    setTypeFilter("ALL");
    setCurrentPage(1);
  }

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    severityFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    typeFilter !== "ALL";

  if (loading && alerts.length === 0) {
    return (
      <div className="alerts-loading">
        <span className="loading-spinner"></span>
        <p>Loading security alerts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alerts-error">
        <p>Could not load alerts: {error}</p>
        <button
          className="alert-retry-button"
          onClick={() => setCurrentPage((page) => page)}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="alerts-container">
      {!limit && (
        <>
          <div className="alerts-toolbar">
            <div className="alerts-toolbar-heading">
              <div>
                <h2>Security Alerts</h2>
                <p>Detected threats requiring attention</p>
              </div>

              {loading && (
                <span className="alerts-refreshing">
                  Updating...
                </span>
              )}
            </div>

            <div className="alert-filters">
              <div className="filter-search">
                <label htmlFor="alert-search">Search alerts</label>
                <input
                  id="alert-search"
                  type="search"
                  placeholder="Search IP, description or threat..."
                  value={searchTerm}
                  onChange={(e) =>
                    changeFilter(setSearchTerm, e.target.value)
                  }
                />
              </div>

              <div className="filter-group">
                <label htmlFor="severity-filter">Severity</label>
                <select
                  id="severity-filter"
                  value={severityFilter}
                  onChange={(e) =>
                    changeFilter(setSeverityFilter, e.target.value)
                  }
                >
                  <option value="ALL">All Severities</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="status-filter">Status</label>
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(e) =>
                    changeFilter(setStatusFilter, e.target.value)
                  }
                >
                  <option value="ALL">All Statuses</option>
                  <option value="OPEN">Open</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="type-filter">Threat Type</label>
                <select
                  id="type-filter"
                  value={typeFilter}
                  onChange={(e) =>
                    changeFilter(setTypeFilter, e.target.value)
                  }
                >
                  <option value="ALL">All Threats</option>
                  <option value="BRUTE_FORCE">Brute Force</option>
                  <option value="UNAUTHORIZED_ACCESS">
                    Unauthorized Access
                  </option>
                </select>
              </div>

              <button
                className="clear-filters-button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                Clear filters
              </button>
            </div>
          </div>

          <div className="filter-summary">
            <div>
              <span className="summary-label">Matching alerts</span>
              <strong>{totalCount}</strong>
            </div>

            <span className="summary-page">
              Page {currentPage}
            </span>
          </div>
        </>
      )}

      <div className="table-wrapper">
        <table className="alerts-table">
          <thead>
            <tr>
              <th>Threat Type</th>
              <th>Severity</th>
              <th>Source IP</th>
              <th>Description</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {alerts.length === 0 ? (
              <tr>
                <td colSpan="6" className="alerts-empty">
                  No alerts match your filters.
                </td>
              </tr>
            ) : (
              alerts.map((alert) => (
                <tr key={alert.id}>
                  <td className="threat-type">
                    {alert.alert_type.replaceAll("_", " ")}
                  </td>

                  <td>
                    <span
                      className={`severity-badge ${alert.severity?.toLowerCase()}`}
                    >
                      {alert.severity}
                    </span>
                  </td>

                  <td className="ip-address">
                    {alert.source_ip}
                  </td>

                  <td className="alert-description">
                    {alert.description}
                  </td>

                  <td>
                    <span
                      className={`status-badge ${
                        alert.is_resolved ? "resolved" : "open"
                      }`}
                    >
                      {alert.is_resolved ? "Resolved" : "Open"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="investigate-button"
                      onClick={() => onSelectAlert?.(alert.id)}
                    >
                      Investigate
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!limit && (
        <div className="alert-pagination">
          <button
            className="pagination-button"
            onClick={() => setCurrentPage((page) => page - 1)}
            disabled={!hasPrevious || loading}
          >
            Previous
          </button>

          <span>
            Page <strong>{currentPage}</strong>
          </span>

          <button
            className="pagination-button"
            onClick={() => setCurrentPage((page) => page + 1)}
            disabled={!hasNext || loading}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default AlertsTable;
