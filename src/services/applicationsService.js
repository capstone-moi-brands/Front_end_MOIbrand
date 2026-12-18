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
  updateStatus: (id, statusLabel, hrMessage) => {
    const status = statusLabelToApiEnum(statusLabel);
    const payload = { status };
    if (typeof hrMessage === "string" && hrMessage.trim()) {
      payload.hrMessage = hrMessage.trim();
    }
    return apiRequest(`/api/applications/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  updateHrdNote: (id, note) =>
    apiRequest(`/api/applications/${encodeURIComponent(id)}/note`, {
      method: "PATCH",
      body: JSON.stringify({ hrdNote: String(note ?? "").trim() }),
    }),
  sendEmail: (id) =>
    apiRequest(`/api/applications/${encodeURIComponent(id)}/send-email`, {
      method: "POST",
    }),
};
