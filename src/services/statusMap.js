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

export function toApplicationStatusLabel(value, fallback = "") {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  if (APPLICATION_STATUS_TO_API_ENUM[raw]) return raw;
  return API_ENUM_TO_APPLICATION_STATUS[raw.toUpperCase()] || raw;
}

const DEFAULT_HR_NOTE_BY_STATUS = {
  Masuk: "Lamaran Anda telah kami terima dan sedang menunggu proses peninjauan.",
  Screening: "Lolos screening awal, silakan tunggu jadwal wawancara.",
  Wawancara: "Undangan wawancara dikirim via WhatsApp/Email.",
  Diterima: "Selamat, Anda diterima bergabung di MOI Fresh!",
  Ditolak:
    "Terima kasih telah melamar di MOI Fresh. Mohon maaf, saat ini lamaran Anda belum dapat melanjutkan ke tahap berikutnya.",
};

export function getDefaultHrdNoteForStatus(statusLabel) {
  const label = toApplicationStatusLabel(statusLabel);
  return DEFAULT_HR_NOTE_BY_STATUS[label] || "";
}
