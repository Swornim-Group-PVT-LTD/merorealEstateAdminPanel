import { parseCookies } from "nookies";
import SERVER_URL from "./serverUrl";

export default function apiFetch(url, options = {}) {
  const requestUrl = new URL(url, SERVER_URL);
  if (requestUrl.origin !== new URL(SERVER_URL).origin) {
    throw new Error("Unexpected API origin");
  }

  const headers = new Headers(options.headers);
  const { token } = parseCookies();
  headers.set("Accept", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  return fetch(requestUrl, { ...options, headers });
}

export async function getApiError(response, fallback) {
  if (response.status === 401) return "Your session is missing or expired. Sign out and sign in again.";
  if (response.status === 403) return "Your account does not have permission for this action.";
  if (response.status === 404) return "This item could not be found. Refresh the list and try again.";
  if (response.status === 429) return "Too many attempts. Wait a moment and try again.";
  if (response.status === 413) return "The upload is too large. Reduce the file sizes and try again.";
  if (response.status === 422) {
    const error = await response.json().catch(() => null);
    const messages = Object.values(error?.errors ?? {}).flat()
      .filter((message) => typeof message === "string" && message.trim());
    return [...new Set(messages)].join(" ") || (typeof error?.message === "string" && error.message)
      || "Check the form details and try again.";
  }
  return fallback;
}
