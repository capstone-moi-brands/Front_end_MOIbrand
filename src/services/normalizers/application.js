import { formatIndoDate } from "../../data/jobs";
import { toApplicationStatusLabel } from "../statusMap";
import { firstDefined, pickList } from "./shared";
import { normalizeScreeningResult } from "./screening";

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

function isFileUrl(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  return /^https?:\/\//i.test(raw) || raw.startsWith("/");
}

export function normalizeApplication(raw) {
  if (!raw || typeof raw !== "object") return null;
  const job = raw.job && typeof raw.job === "object" ? raw.job : {};
  const cvFile = raw.cv && typeof raw.cv === "object" ? raw.cv : null;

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
    "",
  );
  const cvUrl = isFileUrl(cvUrlCandidate) ? String(cvUrlCandidate).trim() : "";

  const screeningResultRaw =
    raw.screeningResult && typeof raw.screeningResult === "object"
      ? raw.screeningResult
      : raw.screening_result && typeof raw.screening_result === "object"
        ? raw.screening_result
        : null;

  const screeningResult = normalizeScreeningResult(screeningResultRaw);

  const screeningScore = screeningResult ? screeningResult.score : "";
  const screeningStatus = screeningResult ? screeningResult.status : "";

  const hasScreeningResult = Boolean(
    screeningResult &&
    (screeningScore !== "" ||
      String(screeningStatus).toUpperCase() === "SCREENED"),
  );

  const screeningMethod = firstDefined(
    raw.screeningMethod,
    raw.screening_method,
  );
  const optOutScreening = firstDefined(
    raw.optOutScreening,
    raw.opt_out_screening,
    raw.optOut,
    raw.opt_out,
  );
  const isOptOut =
    String(screeningMethod).toLowerCase() === "manual" ||
    optOutScreening === true;
  const explicitChoice = firstDefined(
    raw.aiScreeningChoice,
    raw.ai_screening_choice,
    raw.screeningChoice,
    raw.screening_choice,
    isOptOut ? "opt_out" : "agree",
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
      "",
    ),
    applicantEmail: firstDefined(
      raw.applicantEmail,
      raw.applicant_email,
      raw.email,
      raw.user?.email,
      "",
    ),
    applicantPhone: firstDefined(
      raw.applicantPhone,
      raw.applicant_phone,
      raw.phone,
      "",
    ),
    applicantLocation: firstDefined(
      raw.applicantLocation,
      raw.applicant_location,
      raw.location,
      "",
    ),
    jobId: firstDefined(raw.jobId, raw.job_id, job.id, ""),
    jobTitle: firstDefined(
      raw.jobTitle,
      raw.job_title,
      job.roleTitle,
      job.title,
      "",
    ),
    brandName: firstDefined(
      raw.brandName,
      raw.brand_name,
      raw.brand,
      job.name,
      "",
    ),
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
      "Tidak disertakan",
    ),
    expectedSalary: firstDefined(raw.expectedSalary, raw.expected_salary, ""),
    qualification: firstDefined(raw.qualification, raw.education, ""),
    screeningResult: screeningResult || null,
    status:
      toApplicationStatusLabel(
        firstDefined(
          raw.status,
          raw.stage,
          raw.hrStatus,
          raw.hr_status,
          "Masuk",
        ),
      ) || "Masuk",
    hrdNote: firstDefined(
      raw.hrdNote,
      raw.hrd_note,
      raw.hrNote,
      raw.hr_note,
      raw.hrdMessage,
      raw.hrd_message,
      raw.note,
      "",
    ),
    hrdUpdatedAt: firstDefined(
      raw.hrdUpdatedAt,
      raw.hrd_updated_at,
      raw.hrUpdatedAt,
      raw.hr_updated_at,
      "",
    ),
    submittedAt: firstDefined(
      raw.submittedAt,
      raw.submitted_at,
      formatSubmittedAt(firstDefined(raw.createdAt, raw.created_at, "")),
    ),
  };
}

export function normalizeApplicationList(result) {
  return pickList(result, ["applications", "items", "results"])
    .map(normalizeApplication)
    .filter(Boolean);
}
