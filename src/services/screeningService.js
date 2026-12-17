import { apiRequest } from "./http";

export function rescreenApplication(applicationId) {
  if (
    applicationId === undefined ||
    applicationId === null ||
    applicationId === ""
  ) {
    return Promise.reject(
      new Error("applicationId wajib diisi untuk menghitung ulang AI."),
    );
  }
  return apiRequest(
    `/api/screening/${encodeURIComponent(applicationId)}/rescreen`,
    {
      method: "POST",
    },
  );
}
