import { formatIndoDate, getJobMeta, syncVacancyFields } from "../data/jobs";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Origin backend tanpa akhiran `/api` — dipakai untuk membentuk URL absolut berkas
// statis yang dikirim backend (mis. "/uploads/cv/nama.pdf") agar tombol "Buka Berkas
// CV" bisa membukanya di tab baru. VITE_API_URL boleh berisi origin saja
// (http://localhost:3000) maupun origin + "/api"; keduanya dinormalisasi di sini.
export const API_BASE_URL = BASE_URL.replace(/\/api\/?$/i, "").replace(/\/+$/, "");

// JWT hasil login disimpan agar bisa dilampirkan sebagai header
// `Authorization: Bearer <token>` pada setiap request (mis. DELETE /api/jobs/:id).
const AUTH_TOKEN_KEY = "moi_fresh_auth_token_v1";

export function getAuthToken() {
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
    // Abaikan error storage (mode privat / kuota penuh)
  }
}

// Backend dapat mengirim token dengan beberapa nama field berbeda.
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
    // Lampirkan Bearer token bila tersedia agar endpoint terproteksi (mis. hapus
    // lowongan) diizinkan. Cookie HttpOnly tetap dikirim lewat `credentials`.
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    // Sesi JWT disimpan pada HttpOnly cookie, jadi setiap request harus
    // mengirim cookie tersebut ke backend.
    credentials: "include",
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || `HTTP ${response.status}`);
    // Lampirkan metadata HTTP agar pemanggil bisa bereaksi pada status tertentu
    // (mis. 409 = lamaran duplikat / sudah pernah melamar).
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

export const authApi = {
  register: async (payload) => {
    const result = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const token = extractToken(result);
    if (token) setAuthToken(token);
    return result;
  },
  login: async (payload) => {
    const result = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const token = extractToken(result);
    if (token) setAuthToken(token);
    return result;
  },
  me: () => apiRequest("/api/auth/user"),
  // Hapus sesi di server (clear HttpOnly cookie) sebelum state user dibersihkan.
  logout: async () => {
    try {
      return await apiRequest("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      setAuthToken("");
    }
  },
};

export const jobsApi = {
  getAll: (params = "") => apiRequest(`/api/jobs${params}`),
  getById: (id) => apiRequest(`/api/jobs/${id}`),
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
  updateStatus: (id, payload) =>
    apiRequest(`/api/jobs/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};

/* ------------------------------------------------------------------ */
/* Pemetaan status lamaran: label UI (Bahasa Indonesia) ↔ enum backend  */
/* ------------------------------------------------------------------ */
// Backend menyimpan tahap seleksi sebagai enum huruf besar, sedangkan UI
// menampilkan label Bahasa Indonesia. Pemetaan dua arah di bawah memastikan
// status yang dikirim ke backend sesuai kontrak, sekaligus label yang tampil
// di HRD & Portal Pelamar tetap ramah pengguna.
export const APPLICATION_STATUS_TO_API_ENUM = {
  Masuk: "PENDING",
  Screening: "SCREENED",
  Wawancara: "INTERVIEW",
  Diterima: "ACCEPTED",
  Ditolak: "REJECTED",
};

export const API_ENUM_TO_APPLICATION_STATUS = {
  PENDING: "Masuk",
  SCREENED: "Screening",
  INTERVIEW: "Wawancara",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
};

// Ubah label status UI menjadi enum yang dipahami backend (mis. "Diterima" → "ACCEPTED").
// Bila pemanggil sudah mengirim enum langsung, nilai enum tersebut diteruskan apa adanya.
export function statusLabelToApiEnum(label) {
  const key = String(label ?? "").trim();
  if (!key) return "";
  if (APPLICATION_STATUS_TO_API_ENUM[key]) return APPLICATION_STATUS_TO_API_ENUM[key];
  return API_ENUM_TO_APPLICATION_STATUS[key.toUpperCase()] ? key.toUpperCase() : key;
}

// Ubah nilai status dari backend (enum atau label) menjadi label Bahasa Indonesia.
// Nilai yang tidak dikenali dikembalikan apa adanya agar tidak menyesatkan UI.
export function toApplicationStatusLabel(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (APPLICATION_STATUS_TO_API_ENUM[raw]) return raw;
  return API_ENUM_TO_APPLICATION_STATUS[raw.toUpperCase()] || raw;
}

export const applicationsApi = {
  getAll: () => apiRequest("/api/applications"),
  getMy: () => apiRequest("/api/applications/my"),
  getByJob: (jobId) => apiRequest(`/api/applications/job/${jobId}`),
  create: (formData) =>
    apiRequest("/api/applications", {
      method: "POST",
      body: formData,
    }),
  // Simpan perubahan tahap seleksi ke database (bukan hanya state lokal). Label UI
  // dipetakan ke enum backend (mis. "Diterima" → "ACCEPTED") lalu dikirim pada
  // field `status` agar kontrak backend tetap terpenuhi.
  updateStatus: (id, statusLabel) => {
    const status = statusLabelToApiEnum(statusLabel);
    return apiRequest(`/api/applications/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
  // Simpan pesan/catatan HRD terbaru untuk pelamar. Pesan ini tampil di Portal
  // Pelamar (field `hrdNote`) setelah data terbaru diambil dari backend.
  updateHrdNote: (id, note) =>
    apiRequest(`/api/applications/${encodeURIComponent(id)}/note`, {
      method: "PATCH",
      body: JSON.stringify({ hrdNote: String(note ?? "").trim() }),
    }),
};

// Hitung ulang (re-screen) hasil screening AI untuk satu lamaran. Header
// `Authorization: Bearer <token>` HRD dilampirkan otomatis oleh apiRequest dari
// token hasil login. Respons mentah dikembalikan agar pemanggil menormalisasinya
// lewat extractRescreenScreeningResult().
export function rescreenApplication(applicationId) {
  if (applicationId === undefined || applicationId === null || applicationId === "") {
    return Promise.reject(new Error("applicationId wajib diisi untuk menghitung ulang AI."));
  }
  return apiRequest(`/api/screening/${encodeURIComponent(applicationId)}/rescreen`, {
    method: "POST",
  });
}

export const screeningApi = {
  rescreen: rescreenApplication,
};

/* ------------------------------------------------------------------ */
/* Normalizers: map backend responses into the shape the UI expects.    */
/* ------------------------------------------------------------------ */

const firstDefined = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== "");

function pickList(result, keys) {
  if (Array.isArray(result)) return result;
  for (const key of keys) {
    if (Array.isArray(result?.[key])) return result[key];
  }
  if (Array.isArray(result?.data)) return result.data;
  for (const key of keys) {
    if (Array.isArray(result?.data?.[key])) return result.data[key];
  }
  return [];
}

// Kembalikan daftar string dari nilai pertama yang benar-benar menghasilkan isi
// (array string, array objek, string JSON array, maupun teks multi-baris).
// Dipakai agar `description`/`requirements` dari backend yang dikirim sebagai
// string multi-baris (\n) tetap terpecah menjadi array poin terpisah.
function firstNonEmptyList(...values) {
  for (const value of values) {
    const list = toCleanStringList(value);
    if (list.length) return list;
  }
  return [];
}

// Normalisasi sebuah nilai menjadi tanggal ISO (YYYY-MM-DD). Nilai yang tidak
// diawali pola tanggal ISO (mis. label "31 Des 2026") menghasilkan "".
function toISODateOnly(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";
  const match = raw.match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : "";
}

// Ambil tanggal ISO pertama yang valid dari sekumpulan nilai kandidat.
function firstISODate(...values) {
  for (const value of values) {
    const iso = toISODateOnly(value);
    if (iso) return iso;
  }
  return "";
}

function formatSubmittedAt(value) {
  if (!value) return "";
  const raw = String(value);
  const iso = /^\d{4}-\d{2}-\d{2}/.test(raw) ? raw.slice(0, 10) : "";
  if (iso) {
    const label = formatIndoDate(iso);
    if (label) return label;
  }
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    const label = formatIndoDate(parsed.toISOString().slice(0, 10));
    if (label) return label;
  }
  return raw;
}

export function normalizeJob(raw) {
  if (!raw || typeof raw !== "object") return null;

  const id = firstDefined(raw.id, raw._id, raw.jobId);
  // Metadata lokal (kuota, terisi, prioritas, jadwal, auto-tutup) hanya dipakai
  // sebagai FALLBACK bila kolom terkait belum tersedia dari backend, sehingga
  // nilai dari database selalu diutamakan (tidak tertimpa default lokal).
  const meta = getJobMeta(id);

  let isOpen = true;
  if (typeof raw.isOpen === "boolean") {
    isOpen = raw.isOpen;
  } else if (typeof raw.is_open === "boolean") {
    isOpen = raw.is_open;
  } else {
    const status = firstDefined(raw.status, raw.state);
    if (status !== undefined) {
      isOpen = !["closed", "ditutup", "inactive", "nonaktif", "false"].includes(
        String(status).trim().toLowerCase()
      );
    }
  }

  // Kolom kuota dari database (`quota`/`filledQuota`) diutamakan; metadata lokal
  // hanya dipakai bila backend belum menyediakannya. Nilai dikonversi ke angka
  // agar `syncVacancyFields` menghitung sisa slot dengan benar.
  const quotaValue = Number(
    firstDefined(raw.quota, raw.totalSlot, raw.total_slot, raw.slots, raw.slot, meta.quota)
  );
  const filledValue = Number(
    firstDefined(
      raw.filledQuota,
      raw.filled_quota,
      raw.filledSlot,
      raw.filled_slot,
      raw.filled,
      meta.filled
    )
  );

  return syncVacancyFields({
    ...raw,
    id,
    name: firstDefined(raw.name, raw.brand, raw.brandName, raw.brand_name, raw.company, "MOI Brands"),
    roleTitle: firstDefined(raw.roleTitle, raw.role_title, raw.title, raw.position, raw.role, ""),
    company: firstDefined(raw.company, raw.companyName, raw.company_name, "PT Tangga Hijau Kreasi"),
    department: firstDefined(raw.department, raw.division, raw.divisi, ""),
    isOpen,
    // Kolom `status` dari backend ikut dipetakan (mis. "open"/"closed"/"active"),
    // dengan fallback turunan dari isOpen agar nilainya selalu konsisten.
    status: firstDefined(raw.status, raw.state, isOpen ? "open" : "closed"),
    // Field dari database (priority, quota/filledQuota, openDate/closeDate,
    // jobType, location) dipetakan lebih dulu, baru fallback metadata lokal,
    // terakhir default — sehingga nilai backend tidak tertimpa default lokal.
    priority: firstDefined(raw.priority, meta.priority, "new"),
    totalSlot: Number.isFinite(quotaValue) ? quotaValue : 1,
    filledSlot: Number.isFinite(filledValue) ? filledValue : 0,
    remainingSlot: firstDefined(raw.remainingSlot, raw.remaining_slot),
    openDateISO: firstISODate(raw.openDate, raw.openDateISO, raw.open_date_iso, raw.open_date, meta.openDate),
    deadlineISO: firstISODate(
      raw.closeDate,
      raw.close_date,
      raw.deadlineISO,
      raw.deadline_iso,
      raw.deadline,
      meta.closeDate
    ),
    deadline: firstDefined(raw.deadline, ""),
    autoCloseByDeadline: firstDefined(raw.autoCloseByDeadline, raw.auto_close, meta.autoClose),
    workType: firstDefined(raw.jobType, raw.job_type, raw.workType, raw.work_type, raw.type, "Full time"),
    address: firstDefined(raw.location, raw.address, raw.alamat, ""),
    postedAt: firstDefined(raw.postedAt, raw.posted_at, ""),
    applicantNote: firstDefined(raw.applicantNote, raw.applicant_note, ""),
    skills: firstNonEmptyList(raw.skills),
    // `description`/`requirements` dari backend bisa berupa string multi-baris
    // (\n) atau JSON array; keduanya dipecah menjadi array poin. String mentahnya
    // tetap tersimpan karena spread `...raw` di atas tidak dibuang.
    jobDescription: firstNonEmptyList(
      raw.jobDescription,
      raw.job_description,
      raw.description,
      raw.responsibilities,
      raw.responsibility
    ),
    specifications: firstNonEmptyList(
      raw.specifications,
      raw.specification,
      raw.requirements,
      raw.requirement,
      raw.qualifications
    ),
    questionsPreview: firstNonEmptyList(raw.questionsPreview),
    companyIndustry: firstDefined(raw.companyIndustry, "Food & Beverage · MOI Fresh Group"),
    companySize: firstDefined(raw.companySize, "50–200 karyawan"),
  });
}

export function normalizeJobList(result) {
  return pickList(result, ["jobs", "items", "results"]).map(normalizeJob).filter(Boolean);
}

// Ambil nama berkas dari sebuah URL/path (mis. "/uploads/cv/nama.pdf" → "nama.pdf").
function fileNameFromUrl(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";
  const clean = raw.split("?")[0].split("#")[0];
  const segments = clean.split("/").filter(Boolean);
  if (!segments.length) return "";
  try {
    return decodeURIComponent(segments[segments.length - 1]);
  } catch {
    return segments[segments.length - 1];
  }
}

// Apakah nilai tampak seperti URL berkas: absolut (http/https) atau path relatif root.
function isFileUrl(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  return /^https?:\/\//i.test(raw) || raw.startsWith("/");
}

// Ubah path relatif berkas dari backend (mis. "/uploads/cv/nama.pdf") menjadi URL
// absolut memakai origin backend (API_BASE_URL tanpa "/api"), sehingga tombol
// "Buka Berkas CV" bisa membukanya di tab baru. URL absolut dikembalikan apa adanya.
export function resolveUploadUrl(url) {
  const value = typeof url === "string" ? url.trim() : "";
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("/")) return `${API_BASE_URL}${value}`;
  return "";
}

// Deteksi nilai yang tersimpan sebagai string JSON array di database
// (mis. '["poin 1","poin 2"]') dan kembalikan isi array-nya. Mengembalikan
// null bila bukan JSON array valid agar pemanggil bisa memakai fallback lain.
function parseJsonStringArray(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw.startsWith("[") || !raw.endsWith("]")) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// Ubah nilai mentah dari backend menjadi daftar string yang bersih. Mendukung
// array string, array objek (mis. [{ text: "..." }]), string JSON array dari
// database (mis. '["a","b"]'), maupun string tunggal / multi-baris yang
// dipisah oleh baris baru atau karakter bullet.
function toCleanStringList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          return String(
            firstDefined(
              item.text,
              item.point,
              item.label,
              item.title,
              item.value,
              item.summary,
              item.description,
              item.detail,
              item.name,
              ""
            ) || ""
          ).trim();
        }
        return String(item ?? "").trim();
      })
      .filter(Boolean);
  }

  if (typeof value === "string") {
    // Field seperti strengths, weaknesses, atau interviewQuestions kadang
    // tersimpan sebagai string JSON array di database (mis. '["A","B"]').
    // Parse lebih dulu agar setiap poin tampil sebagai bullet/nomor terpisah
    // yang bersih tanpa tanda kurung siku `["..."]` mentah.
    const parsedArray = parseJsonStringArray(value);
    if (parsedArray) return toCleanStringList(parsedArray);

    return value
      .split(/\r?\n|[\u2022\u25CF\u25AA\u00B7]/)
      .map((line) => line.replace(/^\s*(?:[-*\u2013\u2014]|\d+[.)])\s*/, "").trim())
      .filter(Boolean);
  }

  return [];
}

// Ubah sebuah nilai (string/angka/array/objek) menjadi teks tunggal. Objek yang
// hanya berisi pembungkus teks umum (mis. { text: "..." } / { value: "..." })
// ditelusuri; objek kontainer tanpa teks (mis. `analysis`) menghasilkan "".
function coerceToText(value, depth = 0) {
  if (depth > 3) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return toCleanStringList(value).join(" ");
  if (value && typeof value === "object") {
    const wrapped = firstDefined(
      value.text,
      value.value,
      value.label,
      value.message,
      value.content,
      value.point,
      value.title,
      value.name
    );
    if (wrapped !== undefined) return coerceToText(wrapped, depth + 1);
  }
  return "";
}

// Ambil satu nilai teks dari sekumpulan objek sumber dengan mencoba sejumlah
// alias field secara berurutan (mis. "summary" → "insight" → "justification").
function extractStringFromSources(sources, aliases) {
  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    for (const alias of aliases) {
      const value = source[alias];
      if (value === undefined || value === null || value === "") continue;
      const text = coerceToText(value);
      if (text) return text;
    }
  }
  return "";
}

// Ambil daftar string dari sekumpulan objek sumber dengan mencoba sejumlah alias
// field secara berurutan (mis. "strengths" → "kelebihan" → "strong_points").
function extractStringListFromSources(sources, aliases) {
  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    for (const alias of aliases) {
      const value = source[alias];
      if (value === undefined || value === null || value === "") continue;
      const list = toCleanStringList(value);
      if (list.length) return list;
    }
  }
  return [];
}

// Normalisasi objek hasil screening AI dari backend menjadi bentuk konsisten:
// skor kecocokan, ringkasan/justifikasi, rekomendasi keputusan, daftar kelebihan
// & kekurangan, serta saran pertanyaan wawancara. Backend dapat mengirim detail
// analisis langsung pada objek hasil, atau dibungkus di dalam `analysis`,
// `details`, `result`, `aiAnalysis`, atau `data`. Beberapa alias field umum juga
// dipetakan (mis. `kelebihan`/`gaps`/`suggestedQuestions`).
export function normalizeScreeningResult(raw) {
  if (!raw || typeof raw !== "object") return null;

  const sources = [
    raw,
    raw.analysis,
    raw.details,
    raw.result,
    raw.aiAnalysis,
    raw.ai_analysis,
    raw.data,
  ].filter((section) => section && typeof section === "object" && !Array.isArray(section));

  const score = firstDefined(
    raw.score,
    raw.matchScore,
    raw.match_score,
    raw.aiScore,
    raw.ai_score,
    raw.percentage,
    raw.matchPercentage,
    raw.match_percentage,
    ""
  );

  // Ringkasan / justifikasi skor kecocokan.
  const insight = extractStringFromSources(sources, [
    "summary",
    "insight",
    "justification",
    "justifikasi",
    "reasoning",
    "conclusion",
    "analysis",
    "review",
    "description",
    "notes",
    "note",
    "recommendation",
  ]);

  // Rekomendasi keputusan untuk HRD (mis. lanjut wawancara / pertimbangkan).
  const recommendation = extractStringFromSources(sources, [
    "recommendation",
    "decision",
    "verdict",
    "recommendationDecision",
    "recommendation_decision",
    "finalRecommendation",
    "final_recommendation",
    "hrRecommendation",
    "hr_recommendation",
    "advice",
    "suggestion",
    "conclusion",
  ]);

  // Kelebihan / poin kuat kandidat.
  const strengths = extractStringListFromSources(sources, [
    "strengths",
    "strength",
    "strongPoints",
    "strong_points",
    "pros",
    "advantages",
    "positivePoints",
    "positive_points",
    "highlights",
    "matches",
    "kelebihan",
    "poinKuat",
    "poin_kuat",
  ]);

  // Kekurangan / catatan gap terhadap kualifikasi lowongan.
  const weaknesses = extractStringListFromSources(sources, [
    "weaknesses",
    "weakness",
    "gaps",
    "gap",
    "cons",
    "concerns",
    "concern",
    "missingPoints",
    "missing_points",
    "improvements",
    "areasForImprovement",
    "areas_for_improvement",
    "kekurangan",
    "catatanGap",
    "catatan_gap",
  ]);

  // Saran pertanyaan wawancara untuk HRD.
  const interviewQuestions = extractStringListFromSources(sources, [
    "interviewQuestions",
    "interview_questions",
    "suggestedQuestions",
    "suggested_questions",
    "questions",
    "questionSuggestions",
    "question_suggestions",
    "interview",
    "interviewPlan",
    "interview_plan",
    "pertanyaanWawancara",
    "pertanyaan_wawancara",
  ]);

  const status = firstDefined(raw.status, raw.state, "SCREENED");

  return {
    ...raw,
    score,
    insight,
    recommendation,
    strengths,
    weaknesses,
    interviewQuestions,
    status: status || "SCREENED",
  };
}

// Deteksi apakah sebuah objek benar-benar berisi data hasil screening AI
// (memiliki minimal satu field bermakna), sehingga respons envelope seperti
// `{ message: "ok" }` tidak salah dianggap sebagai hasil screening.
function looksLikeScreeningResult(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
  const keys = [
    "score",
    "matchScore",
    "match_score",
    "aiScore",
    "ai_score",
    "percentage",
    "summary",
    "insight",
    "justification",
    "strengths",
    "weaknesses",
    "gaps",
    "recommendation",
    "interviewQuestions",
    "suggestedQuestions",
    "analysis",
  ];
  return keys.some((key) => obj[key] !== undefined && obj[key] !== null && obj[key] !== "");
}

// Ekstrak & normalisasi hasil screening AI dari respons
// POST /api/screening/:applicationId/rescreen. Backend dapat mengirim hasil
// secara langsung, dibungkus `{ screeningResult }`/`{ screening_result }`,
// maupun sebagai bagian dari objek lamaran lengkap (`application`/`data`).
// Mengembalikan objek hasil ternormalisasi, atau null bila tidak ada hasil valid.
export function extractRescreenScreeningResult(result) {
  if (!result || typeof result !== "object") return null;

  const application =
    (result.application && typeof result.application === "object" && result.application) ||
    (result.data?.application &&
      typeof result.data.application === "object" &&
      result.data.application) ||
    null;
  const envelope =
    result.data && typeof result.data === "object" && !Array.isArray(result.data)
      ? result.data
      : null;

  const candidates = [
    result.screeningResult,
    result.screening_result,
    envelope?.screeningResult,
    envelope?.screening_result,
    application?.screeningResult,
    application?.screening_result,
    result,
    envelope,
  ];

  for (const candidate of candidates) {
    if (looksLikeScreeningResult(candidate)) return normalizeScreeningResult(candidate);
  }
  return null;
}

export function normalizeApplication(raw) {
  if (!raw || typeof raw !== "object") return null;
  const job = raw.job && typeof raw.job === "object" ? raw.job : {};
  const cvFile = raw.cv && typeof raw.cv === "object" ? raw.cv : null;

  // Path/URL berkas CV dari backend (mis. "/uploads/cv/nama.pdf" atau URL absolut).
  const cvUrlCandidate = firstDefined(
    raw.cvUrl,
    raw.cv_url,
    raw.resumeUrl,
    raw.resume_url,
    raw.fileUrl,
    raw.file_url,
    cvFile?.url,
    cvFile?.path,
    cvFile?.location,
    ""
  );
  const cvUrl = isFileUrl(cvUrlCandidate) ? String(cvUrlCandidate).trim() : "";

  // Relasi tunggal hasil screening AI: skor kecocokan 0-100, ringkasan/justifikasi,
  // daftar kelebihan & kekurangan, rekomendasi keputusan, dan saran pertanyaan
  // wawancara. Backend dapat mengirimnya sebagai object `screeningResult`.
  const screeningResultRaw =
    raw.screeningResult && typeof raw.screeningResult === "object"
      ? raw.screeningResult
      : raw.screening_result && typeof raw.screening_result === "object"
        ? raw.screening_result
        : null;

  // Petakan berbagai alias field backend menjadi bentuk yang konsisten dipakai UI.
  const screeningResult = normalizeScreeningResult(screeningResultRaw);

  const screeningScore = screeningResult ? screeningResult.score : "";
  const screeningStatus = screeningResult ? screeningResult.status : "";

  // Adanya relasi screeningResult menandakan pelamar memakai screening AI, sehingga
  // otomatis masuk kategori "AI" (bukan fallback "opt_out"/Review Manual HR).
  const hasScreeningResult = Boolean(
    screeningResult &&
      (screeningScore !== "" || String(screeningStatus).toUpperCase() === "SCREENED")
  );

  const screeningMethod = firstDefined(raw.screeningMethod, raw.screening_method);
  const optOutScreening = firstDefined(
    raw.optOutScreening,
    raw.opt_out_screening,
    raw.optOut,
    raw.opt_out
  );
  // Screening AI kini menjadi default untuk semua pelamar. Kategori "opt_out"
  // (Review Manual HR) hanya dipakai bila backend secara eksplisit menandai
  // screeningMethod 'manual' atau optOutScreening === true — bukan sekadar karena
  // screeningResult belum tersedia (masih null).
  const isOptOut =
    String(screeningMethod).toLowerCase() === "manual" || optOutScreening === true;
  const explicitChoice = firstDefined(
    raw.aiScreeningChoice,
    raw.ai_screening_choice,
    raw.screeningChoice,
    raw.screening_choice,
    isOptOut ? "opt_out" : "agree"
  );

  return {
    ...raw,
    id: firstDefined(raw.id, raw._id, raw.applicationId, raw.application_id),
    applicantName: firstDefined(
      raw.applicantName,
      raw.applicant_name,
      raw.name,
      raw.fullName,
      raw.full_name,
      raw.user?.name,
      ""
    ),
    applicantEmail: firstDefined(
      raw.applicantEmail,
      raw.applicant_email,
      raw.email,
      raw.user?.email,
      ""
    ),
    applicantPhone: firstDefined(raw.applicantPhone, raw.applicant_phone, raw.phone, ""),
    applicantLocation: firstDefined(raw.applicantLocation, raw.applicant_location, raw.location, ""),
    jobId: firstDefined(raw.jobId, raw.job_id, job.id, ""),
    jobTitle: firstDefined(raw.jobTitle, raw.job_title, job.roleTitle, job.title, ""),
    brandName: firstDefined(raw.brandName, raw.brand_name, raw.brand, job.name, ""),
    aiScreeningChoice: hasScreeningResult ? "agree" : explicitChoice,
    cvUrl,
    resumeFileName: firstDefined(
      raw.resumeFileName,
      raw.resume_file_name,
      raw.cvFileName,
      raw.cv_file_name,
      cvFile?.originalName,
      cvFile?.filename,
      cvFile?.name,
      fileNameFromUrl(cvUrl),
      "Tidak disertakan"
    ),
    expectedSalary: firstDefined(raw.expectedSalary, raw.expected_salary, ""),
    qualification: firstDefined(raw.qualification, raw.education, ""),
    screeningResult: screeningResult || null,
    // Status tahap seleksi: enum backend (mis. ACCEPTED/REJECTED/INTERVIEW/SCREENED/
    // PENDING) dipetakan menjadi label Bahasa Indonesia, dan field alternatif
    // `stage`/`hrStatus` ikut dibaca bila backend memakainya.
    status:
      toApplicationStatusLabel(
        firstDefined(raw.status, raw.stage, raw.hrStatus, raw.hr_status, "Masuk")
      ) || "Masuk",
    // Pesan/catatan terbaru dari HRD yang tampil di Portal Pelamar.
    hrdNote: firstDefined(
      raw.hrdNote,
      raw.hrd_note,
      raw.hrNote,
      raw.hr_note,
      raw.hrdMessage,
      raw.hrd_message,
      raw.note,
      ""
    ),
    // Waktu pesan/status HRD terakhir dikirim (label jam lokal dari backend).
    hrdUpdatedAt: firstDefined(
      raw.hrdUpdatedAt,
      raw.hrd_updated_at,
      raw.hrUpdatedAt,
      raw.hr_updated_at,
      ""
    ),
    submittedAt: firstDefined(
      raw.submittedAt,
      raw.submitted_at,
      formatSubmittedAt(firstDefined(raw.createdAt, raw.created_at, ""))
    ),
  };
}

export function normalizeApplicationList(result) {
  return pickList(result, ["applications", "items", "results"]).map(normalizeApplication).filter(Boolean);
}