import { apiRequest } from "./http";
import { statusLabelToApiEnum } from "./statusMap";

export const applicationsApi = {
  getAll: () => apiRequest("/api/applications"),
  getMy: () => apiRequest("/api/applications/my"),
  create: (formData) =>
    apiRequest("/api/applications", {
      method: "POST",
      body: formData,
    }),
  updateStatus: (id, statusLabel) => {
    const status = statusLabelToApiEnum(statusLabel);
    return apiRequest(`/api/applications/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
  updateHrdNote: (id, note) =>
    apiRequest(`/api/applications/${encodeURIComponent(id)}/note`, {
      method: "PATCH",
      body: JSON.stringify({ hrdNote: String(note ?? "").trim() }),
    }),
};
