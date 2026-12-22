
import { useEffect, useState } from "react";
import { getEvents } from "./api";

function EventsTable({ limit }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [usernameFilter, setUsernameFilter] = useState("");
  const [sourceIpFilter, setSourceIpFilter] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      try {
        setLoading(true);
        setError("");

        const data = await getEvents({
          search: searchTerm,
          level: levelFilter,
          username: usernameFilter,
          sourceIp: sourceIpFilter,
          page: currentPage,
          pageSize: limit || 5,
        });

        if (!active) return;

        const eventData = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : [];

        setEvents(eventData);
        setTotalCount(data?.count ?? eventData.length);
        setHasNext(Boolean(data?.next));
        setHasPrevious(Boolean(data?.previous));

      } catch (err) {
        if (!active) return;

        console.error("EVENT LOADING ERROR:", err);
        setError(err.message);

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    // Delay requests slightly while the user is typing.
    const timeoutId = setTimeout(loadEvents, 300);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };

  }, [
    searchTerm,
    levelFilter,
    usernameFilter,
    sourceIpFilter,
    currentPage,
    limit,
  ]);

  // Filter handlers
  function handleSearchChange(value) {
    setSearchTerm(value);
    setCurrentPage(1);
  }

  function handleLevelChange(value) {
    setLevelFilter(value);
    setCurrentPage(1);
  }

  function handleUsernameChange(value) {
    setUsernameFilter(value);
    setCurrentPage(1);
  }

  function handleSourceIpChange(value) {
    setSourceIpFilter(value);
    setCurrentPage(1);
  }

  function clearFilters() {
    setSearchTerm("");
    setLevelFilter("ALL");
    setUsernameFilter("");
    setSourceIpFilter("");
    setCurrentPage(1);
  }

  // Pagination handlers
  function handlePreviousPage() {
    if (hasPrevious) {
      setCurrentPage((page) => page - 1);
    }
  }

  function handleNextPage() {
    if (hasNext) {
      setCurrentPage((page) => page + 1);
    }
  }

  if (loading && events.length === 0) {
    return <p>Loading security events...</p>;
  }

  if (error) {
    return (
      <p className="error-message">
        Could not load security events: {error}
      </p>
    );
  }

  return (
    <div className="alerts-container">

      {/* Event filtering controls */}
      {!limit && (
        <div className="alert-filters">

          <div className="filter-search">
            <label htmlFor="event-search">
              Search Events
            </label>

            <input
              id="event-search"
              type="text"
              placeholder="Search username, IP, message or level..."
              value={searchTerm}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
            />
          </div>

          <div className="filter-group">
            <label htmlFor="event-level-filter">
              Log Level
            </label>

            <select
              id="event-level-filter"
              value={levelFilter}
              onChange={(event) =>
                handleLevelChange(event.target.value)
              }
            >
              <option value="ALL">All Levels</option>
              <option value="INFO">Info</option>
              <option value="WARNING">Warning</option>
              <option value="ERROR">Error</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="event-username-filter">
              Username
            </label>

            <input
              id="event-username-filter"
              type="text"
              placeholder="Filter by username"
              value={usernameFilter}
              onChange={(event) =>
                handleUsernameChange(event.target.value)
              }
            />
          </div>

          <div className="filter-group">
            <label htmlFor="event-ip-filter">
              Source IP
            </label>

            <input
              id="event-ip-filter"
              type="text"
              placeholder="Filter by IP address"
              value={sourceIpFilter}
              onChange={(event) =>
                handleSourceIpChange(event.target.value)
              }
            />
          </div>

          <button
            className="view-all-button"
            onClick={clearFilters}
          >
            Clear Filters
          </button>

        </div>
      )}

      {/* Results summary */}
      {!limit && (
        <div className="filter-summary">
          Showing {events.length} of {totalCount} matching events
          {" — "}Page {currentPage}
        </div>
      )}

      {/* Events table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>TIME</th>
              <th>LEVEL</th>
              <th>USER</th>
              <th>SOURCE IP</th>
              <th>EVENT</th>
            </tr>
          </thead>

          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan="5">
                  No security events match your filters.
                </td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event.id}>
                  <td>
                    {new Date(event.timestamp).toLocaleTimeString(
                      [],
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      }
                    )}
                  </td>

                  <td>
                    <span
                      className={`event-level ${event.level.toLowerCase()}`}
                    >
                      {event.level}
                    </span>
                  </td>

                  <td>{event.username}</td>

                  <td className="ip-address">
                    {event.source_ip}
                  </td>

                  <td>{event.message}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      {!limit && (
        <div className="alert-pagination">
          <button
            className="view-all-button"
            onClick={handlePreviousPage}
            disabled={!hasPrevious || loading}
          >
            Previous
          </button>

          <span>Page {currentPage}</span>

          <button
            className="view-all-button"
            onClick={handleNextPage}
            disabled={!hasNext || loading}
          >
            Next
          </button>
        </div>
      )}

    </div>
  );
}

export default EventsTable;
