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
