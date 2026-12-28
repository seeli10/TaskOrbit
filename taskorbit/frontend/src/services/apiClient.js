const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
let csrfToken = null;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function apiUrl(path) {
  if (!API_BASE_URL) {
    throw new Error(
      "Backend URL is not configured. Set VITE_API_BASE_URL in your frontend environment.",
    );
  }
  return `${API_BASE_URL.replace(/\/+$/, "")}${path}`;
}

export async function apiRequest(path, options = {}) {
  const method = (options.method ?? "GET").toUpperCase();
  const unsafeMethod = !["GET", "HEAD", "OPTIONS"].includes(method);
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (unsafeMethod) {
    if (!csrfToken) {
      const csrfResult = await apiRequest("/api/auth/csrf");
      csrfToken = csrfResult.token;
    }
    headers["X-XSRF-TOKEN"] = csrfToken;
  }

  let response;
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      method,
      headers,
      credentials: "include",
    });
  } catch (error) {
    throw new Error(
      "Unable to reach the server. Please make sure the backend is running.",
      { cause: error },
    );
  }

  let result = null;
  const text = await response.text();
  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      throw new Error("The server returned an unreadable response.");
    }
  }

  if (!response.ok) {
    const message =
      typeof result?.message === "string"
        ? result.message
        : `Request failed with status ${response.status}.`;
    throw new ApiError(message, response.status);
  }
  return result;
}

export function clearCsrfToken() {
  csrfToken = null;
}
