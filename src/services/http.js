const AUTH_TOKEN_KEY = import.meta.env.VITE_AUTH_TOKEN_KEY;

function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, String(token));
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
  }
}

// The backend returns the JWT under different field names.
export function extractToken(result) {
  return (
    result?.token ||
    result?.accessToken ||
    result?.access_token ||
    result?.jwt ||
    result?.data?.token ||
    result?.data?.accessToken ||
    result?.data?.access_token ||
    result?.data?.jwt ||
    ""
  );
}

export async function apiRequest(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;
  const token = getAuthToken();

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(endpoint, {
    ...options,
    // Session JWT also lives in an HttpOnly cookie.
    credentials: "include",
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || `HTTP ${response.status}`);
    // Callers branch on status, e.g. 409 for a duplicate application.
    error.status = response.status;
    error.code = data?.code || null;
    error.data = data;
    throw error;
  }

  return data;
}

export function extractUser(result) {
  return result?.user || result?.data?.user || result?.data || result || null;
}

// Backend returns relative paths like "/uploads/cv/x.pdf", data URLs, or object storage URLs.
export function resolveUploadUrl(url) {
  const value =
    typeof url === "string" ? url.trim().replace(/\\/g, "/") : "";
  if (!value) return "";
  if (/^https?:\/\//i.test(value) || /^data:image\//i.test(value)) return value;
  if (value.startsWith("/")) return value;
  if (/^uploads\//i.test(value)) return `/${value}`;
  if (/^avatars\//i.test(value)) return `/uploads/${value}`;
  return "";
}
