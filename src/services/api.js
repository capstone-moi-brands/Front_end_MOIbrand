import { formatIndoDate, syncVacancyFields } from "../data/jobs";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function apiRequest(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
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
  register: (payload) =>
    apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest("/api/auth/user"),
  // Hapus sesi di server (clear HttpOnly cookie) sebelum state user dibersihkan.
  logout: () =>
    apiRequest("/api/auth/logout", {
      method: "POST",
    }),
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

export const applicationsApi = {
  getAll: () => apiRequest("/api/applications"),
  getMy: () => apiRequest("/api/applications/my"),
  getByJob: (jobId) => apiRequest(`/api/applications/job/${jobId}`),
  create: (formData) =>
    apiRequest("/api/applications", {
      method: "POST",
      body: formData,
    }),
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

  return syncVacancyFields({
    ...raw,
    id: firstDefined(raw.id, raw._id, raw.jobId),
    name: firstDefined(raw.name, raw.brand, raw.brandName, raw.brand_name, raw.company, "MOI Brands"),
    roleTitle: firstDefined(raw.roleTitle, raw.role_title, raw.title, raw.position, raw.role, ""),
    company: firstDefined(raw.company, raw.companyName, raw.company_name, "PT Tangga Hijau Kreasi"),
    department: firstDefined(raw.department, raw.division, ""),
    isOpen,
    priority: firstDefined(raw.priority, "new"),
    totalSlot: firstDefined(raw.totalSlot, raw.total_slot, raw.slots, raw.quota, 1),
    filledSlot: firstDefined(raw.filledSlot, raw.filled_slot, raw.filled, 0),
    remainingSlot: firstDefined(raw.remainingSlot, raw.remaining_slot),
    openDateISO: firstDefined(raw.openDateISO, raw.open_date_iso, ""),
    deadlineISO: firstDefined(raw.deadlineISO, raw.deadline_iso, ""),
    deadline: firstDefined(raw.deadline, ""),
    workType: firstDefined(raw.workType, raw.work_type, raw.type, "Full time"),
    address: firstDefined(raw.address, raw.location, ""),
    postedAt: firstDefined(raw.postedAt, raw.posted_at, ""),
    applicantNote: firstDefined(raw.applicantNote, raw.applicant_note, ""),
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    jobDescription: Array.isArray(raw.jobDescription)
      ? raw.jobDescription
      : Array.isArray(raw.description)
        ? raw.description
        : [],
    specifications: Array.isArray(raw.specifications) ? raw.specifications : [],
    questionsPreview: Array.isArray(raw.questionsPreview) ? raw.questionsPreview : [],
    companyIndustry: firstDefined(raw.companyIndustry, "Food & Beverage · MOI Fresh Group"),
    companySize: firstDefined(raw.companySize, "50–200 karyawan"),
  });
}

export function normalizeJobList(result) {
  return pickList(result, ["jobs", "items", "results"]).map(normalizeJob).filter(Boolean);
}

export function normalizeApplication(raw) {
  if (!raw || typeof raw !== "object") return null;
  const job = raw.job && typeof raw.job === "object" ? raw.job : {};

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
    aiScreeningChoice: firstDefined(
      raw.aiScreeningChoice,
      raw.ai_screening_choice,
      raw.screeningChoice,
      raw.screening_choice,
      "opt_out"
    ),
    resumeFileName: firstDefined(
      raw.resumeFileName,
      raw.resume_file_name,
      raw.cvFileName,
      raw.cv_file_name,
      raw.cvUrl,
      raw.cv,
      "Tidak disertakan"
    ),
    expectedSalary: firstDefined(raw.expectedSalary, raw.expected_salary, ""),
    qualification: firstDefined(raw.qualification, raw.education, ""),
    status: firstDefined(raw.status, "Masuk"),
    hrdNote: firstDefined(raw.hrdNote, raw.hrd_note, raw.note, ""),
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