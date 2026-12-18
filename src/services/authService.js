import { apiRequest, extractToken, setAuthToken } from "./http";

async function authenticate(endpoint, payload) {
  const result = await apiRequest(endpoint, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  const token = extractToken(result);
  if (token) setAuthToken(token);
  return result;
}

export const authApi = {
  register: (payload) => authenticate("/api/auth/register", payload),
  login: (payload) => authenticate("/api/auth/login", payload),
  me: () => apiRequest("/api/auth/user"),
  logout: async () => {
    try {
      return await apiRequest("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      setAuthToken("");
    }
  },
  listHrAccounts: () => apiRequest("/api/auth/hr-accounts"),
  createHrAccount: (payload) =>
    apiRequest("/api/auth/hr-accounts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
