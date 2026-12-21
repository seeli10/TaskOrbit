const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function login(username, password) {
  if (!API_BASE_URL) {
    throw new Error(
      "Backend URL is not configured. Set VITE_API_BASE_URL in your frontend environment.",
    );
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL.replace(/\/+$/, "")}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch (error) {
    throw new Error(
      "Unable to reach the server. Please make sure the backend is running.",
      { cause: error },
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an unreadable response. Please try again.");
  }

  if (!response.ok || result?.success !== true) {
    throw new Error(
      typeof result?.message === "string"
        ? result.message
        : "Unable to sign in. Please check your details and try again.",
    );
  }

  if (typeof result.username !== "string" || !result.username.trim()) {
    throw new Error("The server response did not include a username.");
  }

  return result;
}
