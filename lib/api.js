const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
const DEMO_TOKEN = process.env.NEXT_PUBLIC_DEMO_TOKEN || "";

export async function apiRequest(path, token, options = {}) {
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "অনুরোধটি সম্পন্ন করা যায়নি");
  return payload;
}

export function getToken() {
  const token = sessionStorage.getItem("mahbubagro-token");
  if (!token) return null;
  if (DEMO_TOKEN && token === DEMO_TOKEN) return token;
  try {
    const encodedPayload = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!encodedPayload) throw new Error("Invalid token");
    const payload = JSON.parse(atob(encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, "=")));
    if (!payload.exp || payload.exp * 1000 <= Date.now()) {
      sessionStorage.removeItem("mahbubagro-token");
      return null;
    }
    return token;
  } catch {
    sessionStorage.removeItem("mahbubagro-token");
    return null;
  }
}

export function getRole(token = getToken()) {
  if (!token) return "";
  try {
    const encodedPayload = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!encodedPayload) return "";
    const payload = JSON.parse(atob(encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, "=")));
    return typeof payload.role === "string" ? payload.role : "";
  } catch {
    return "";
  }
}
