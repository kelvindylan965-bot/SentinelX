
const API_BASE_URL = "/api";

function getCookie(name) {
  const cookies = document.cookie.split(";");

  for (const cookie of cookies) {
    const trimmedCookie = cookie.trim();

    if (trimmedCookie.startsWith(`${name}=`)) {
      return decodeURIComponent(
        trimmedCookie.substring(name.length + 1)
      );
    }
  }

  return null;
}

async function apiRequest(endpoint, options = {}) {
  const method = (options.method || "GET").toUpperCase();

  const headers = {
    Accept: "application/json",
    ...(options.body
      ? { "Content-Type": "application/json" }
      : {}),
    ...options.headers,
  };

  const safeMethods = ["GET", "HEAD", "OPTIONS", "TRACE"];

  // Obtain a CSRF cookie before modifying data.
  if (!safeMethods.includes(method)) {
    const csrfResponse = await fetch(
      `${API_BASE_URL}/csrf-token/`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!csrfResponse.ok) {
      throw new Error("Could not obtain a CSRF token.");
    }

    const csrfToken = getCookie("csrftoken");

    if (!csrfToken) {
      throw new Error("CSRF cookie was not received.");
    }

    headers["X-CSRFToken"] = csrfToken;
  }

  // Send the actual API request.
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    method,
    credentials: "include",
    headers,
  });

  if (!response.ok) {
    let errorMessage = `API request failed: ${response.status}`;

    try {
      const errorData = await response.json();
      errorMessage = JSON.stringify(errorData);
    } catch {
      // Keep the original HTTP error message.
    }

    throw new Error(errorMessage);
  }

  return response.json();
}

// Retrieve alerts with optional server-side filters.
export function getAlerts(filters = {}) {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.severity && filters.severity !== "ALL") {
    params.set("severity", filters.severity);
  }

  if (filters.type && filters.type !== "ALL") {
    params.set("alert_type", filters.type);
  }

  if (filters.status && filters.status !== "ALL") {
    params.set(
      "is_resolved",
      filters.status === "RESOLVED" ? "true" : "false"
    );
  }

  if (filters.page) {
    params.set("page", filters.page);
  }

  if (filters.pageSize) {
    params.set("page_size", filters.pageSize);
  }

  const queryString = params.toString();

  return apiRequest(
    `/alerts/${queryString ? `?${queryString}` : ""}`
  );
}

// Retrieve security events with optional search and filters.
export function getEvents(filters = {}) {
  const params = new URLSearchParams();

  // General search.
  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  // Filter by log level.
  if (filters.level && filters.level !== "ALL") {
    params.set("level", filters.level);
  }

  // Filter by username.
  if (filters.username?.trim()) {
    params.set("username", filters.username.trim());
  }

  // Filter by source IP.
  if (filters.sourceIp?.trim()) {
    params.set("source_ip", filters.sourceIp.trim());
  }

  // Pagination.
  if (filters.page) {
    params.set("page", filters.page);
  }

  if (filters.pageSize) {
    params.set("page_size", filters.pageSize);
  }

  const queryString = params.toString();

  return apiRequest(
    `/events/${queryString ? `?${queryString}` : ""}`
  );
}

// Retrieve dashboard analytics.
export function getAnalytics() {
  return apiRequest("/analytics/");
}

// Retrieve an individual security alert.
export function getAlertDetail(id) {
  return apiRequest(`/alerts/${id}/`);
}

// Update an individual security alert.
export function updateAlert(id, updates) {
  return apiRequest(`/alerts/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}
export function getCurrentUser() {
  return apiRequest("/auth/me/");
}

export function login(username, password) {
  return apiRequest("/auth/login/", {
    method: "POST",
    body: JSON.stringify({
      username,
      password,
    }),
  });
}

export function logout() {
  return apiRequest("/auth/logout/", {
    method: "POST",
  });
}