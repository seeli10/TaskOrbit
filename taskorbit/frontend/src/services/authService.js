import { apiRequest } from "./apiClient.js";

export async function login(username, password) {
  const result = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

  if (typeof result.username !== "string" || !result.username.trim()) {
    throw new Error("The server response did not include a username.");
  }

  return result;
}

export function getCurrentUser() {
  return apiRequest("/api/users/me");
}

export function logout() {
  return apiRequest("/api/auth/logout", {
    method: "POST",
  });
}
