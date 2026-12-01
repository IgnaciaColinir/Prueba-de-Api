const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:10000/api"
).replace(/\/+$/, "");
let bearerToken = null;

export function setBearerToken(token) {
  bearerToken = token;
}

export async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && bearerToken) headers.Authorization = `Bearer ${bearerToken}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const responseText = await response.text();
    let message = responseText || `Error HTTP ${response.status}`;

    if (responseText) {
      try {
        const errorBody = JSON.parse(responseText);
        message = errorBody.detail || errorBody.message || errorBody.title || message;
      } catch {
        message = responseText;
      }
    }

    const error = new Error(message);
    error.status = response.status;
    if (response.status === 401) {
      setBearerToken(null);
      window.dispatchEvent(new Event("velvetique:unauthorized"));
    }
    throw error;
  }

  return response.status === 204 ? null : response.json();
}

export function getApiOrigin() {
  return new URL(API_BASE_URL).origin;
}
