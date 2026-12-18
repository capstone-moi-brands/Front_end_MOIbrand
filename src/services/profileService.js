import { apiRequest } from "./http";

function buildProfileFormData(payload) {
  const formData = new FormData();
  formData.append("name", payload.name);
  formData.append("phone", payload.phone);
  formData.append("location", payload.location);
  formData.append("isFreshGraduate", String(Boolean(payload.isFreshGraduate)));
  formData.append("careerHistory", JSON.stringify(payload.careerHistory || []));
  formData.append("education", JSON.stringify(payload.education || []));
  formData.append("certifications", JSON.stringify(payload.certifications || []));
  formData.append("skills", JSON.stringify(payload.skills || []));
  if (payload.avatarFile instanceof File) {
    formData.append("avatar", payload.avatarFile);
  } else if (typeof payload.avatarUrl === "string" && payload.avatarUrl.trim()) {
    formData.append("avatarUrl", payload.avatarUrl.trim());
  }
  return formData;
}

export const profileApi = {
  get: () => apiRequest("/api/profile"),
  update: (payload) => {
    const hasAvatarFile = payload?.avatarFile instanceof File;
    const avatarUrl =
      typeof payload?.avatarUrl === "string" && payload.avatarUrl.trim()
        ? payload.avatarUrl.trim()
        : undefined;
    return apiRequest("/api/profile", {
      method: "PUT",
      body: hasAvatarFile
        ? buildProfileFormData(payload)
        : JSON.stringify({
            name: payload.name,
            phone: payload.phone,
            location: payload.location,
            isFreshGraduate: Boolean(payload.isFreshGraduate),
            careerHistory: payload.careerHistory || [],
            education: payload.education || [],
            certifications: payload.certifications || [],
            skills: payload.skills || [],
            ...(avatarUrl ? { avatarUrl } : {}),
          }),
    });
  },
};

