const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4001/api/v1";

export function getAccessToken () {
  return window.localStorage.getItem("codenotes_access_token");
}
export function setAccessToken (token: string) {
  window.localStorage.setItem("codenotes_access_token", token);
}
export function clearAccessToken () {
  window.localStorage.removeItem("codenotes_access_token");
}

export async function apiRequest<T = any> (path: string, options: RequestInit = {}) {
  const token = getAccessToken();
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers, cache: "no-store" });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined;
  return response.json() as Promise<T>;
}
