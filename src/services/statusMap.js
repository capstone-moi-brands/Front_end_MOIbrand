// UI shows Indonesian labels; the backend stores uppercase enums.
const APPLICATION_STATUS_TO_API_ENUM = {
  Masuk: "PENDING",
  Screening: "SCREENED",
  Wawancara: "INTERVIEW",
  Diterima: "ACCEPTED",
  Ditolak: "REJECTED",
};

const API_ENUM_TO_APPLICATION_STATUS = {
  PENDING: "Masuk",
  SCREENED: "Screening",
  INTERVIEW: "Wawancara",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
};

export function statusLabelToApiEnum(label) {
  const key = String(label ?? "").trim();
  if (!key) return "";
  if (APPLICATION_STATUS_TO_API_ENUM[key])
    return APPLICATION_STATUS_TO_API_ENUM[key];
  return API_ENUM_TO_APPLICATION_STATUS[key.toUpperCase()]
    ? key.toUpperCase()
    : key;
}

export function toApplicationStatusLabel(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (APPLICATION_STATUS_TO_API_ENUM[raw]) return raw;
  return API_ENUM_TO_APPLICATION_STATUS[raw.toUpperCase()] || raw;
}
