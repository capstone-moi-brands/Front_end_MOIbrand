import { apiRequest } from "./http";

export const jobsApi = {
  getAll: (params = "") => apiRequest(`/api/jobs${params}`),
  create: (payload) =>
    apiRequest("/api/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/api/jobs/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  delete: (id) =>
    apiRequest(`/api/jobs/${id}`, {
      method: "DELETE",
    }),
};
