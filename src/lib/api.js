export const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

export function resolveApiUrl(path) {
  if (path.startsWith("http")) {
    return path;
  }

  if (API_BASE.startsWith("http")) {
    const origin = new URL(API_BASE).origin;
    return `${origin}${path}`;
  }

  return path;
}

export async function apiRequest(path, init = {}) {
  const headers = new Headers(init.headers || {});
  const isFormData = init.body instanceof FormData;

  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...init,
    headers,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String(payload.error)
        : "Request failed.";
    throw new Error(message);
  }

  return payload;
}
