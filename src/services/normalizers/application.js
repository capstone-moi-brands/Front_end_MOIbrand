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
  return (
    /^https?:\/\//i.test(raw) ||
    /^data:image\//i.test(raw) ||
    raw.startsWith("/") ||
    /^uploads\//i.test(raw)
  );
}

function pickUrlCandidate(...candidates) {
  for (const candidate of candidates) {
    if (typeof candidate === "string" && isFileUrl(candidate)) {
      return candidate.trim();
    }
    if (candidate && typeof candidate === "object") {
      const nested = firstDefined(
        candidate.url,
        candidate.path,
        candidate.location,
        candidate.src,
      );
      if (typeof nested === "string" && isFileUrl(nested)) {
        return nested.trim();
      }
    }
  }
  return "";
}

export function normalizeApplication(raw) {
  if (!raw || typeof raw !== "object") return null;
  const job = raw.job && typeof raw.job === "object" ? raw.job : {};
  const userObj = raw.user && typeof raw.user === "object" ? raw.user : {};
  const applicantObj =
    raw.applicant && typeof raw.applicant === "object" ? raw.applicant : {};
  const profileObj =
    raw.profile && typeof raw.profile === "object" ? raw.profile : {};
  const cvFile = raw.cv && typeof raw.cv === "object" ? raw.cv : null;

  const cvUrl = pickUrlCandidate(
    raw.cvUrl,
    raw.cv_url,
    raw.resumeUrl,
    raw.resume_url,
    raw.fileUrl,
    raw.file_url,
    cvFile,
  );

  const applicantAvatarUrl = pickUrlCandidate(
    raw.applicantAvatarUrl,
    raw.applicant_avatar_url,
    raw.avatarUrl,
    raw.avatar_url,
    raw.photoUrl,
    raw.photo_url,
    raw.profilePhoto,
    raw.profile_photo,
    raw.profilePhotoUrl,
    raw.profile_photo_url,
    raw.avatar,
    raw.photo,
    raw.imageUrl,
    raw.image_url,
    applicantObj.avatarUrl,
    applicantObj.avatar_url,
    applicantObj.photoUrl,
    applicantObj.photo_url,
    applicantObj.profilePhoto,
    applicantObj.avatar,
    userObj.avatarUrl,
    userObj.avatar_url,
    userObj.photoUrl,
    userObj.photo_url,
    userObj.profilePhoto,
    userObj.avatar,
    profileObj.avatarUrl,
    profileObj.avatar_url,
    profileObj.photoUrl,
    profileObj.avatar,
  );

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
      applicantObj.name,
      userObj.name,
      "",
    ),
    applicantEmail: firstDefined(
      raw.applicantEmail,
      raw.applicant_email,
      raw.email,
      applicantObj.email,
      userObj.email,
      "",
    ),
    applicantPhone: firstDefined(
      raw.applicantPhone,
      raw.applicant_phone,
      raw.phone,
      raw.phoneNumber,
      raw.phone_number,
      raw.whatsapp,
      raw.noHp,
      raw.no_hp,
      applicantObj.phone,
      applicantObj.phoneNumber,
      applicantObj.phone_number,
      userObj.phone,
      userObj.phoneNumber,
      userObj.phone_number,
      profileObj.phone,
      "",
    ),
    applicantLocation: firstDefined(
      raw.applicantLocation,
      raw.applicant_location,
      raw.location,
      applicantObj.location,
      userObj.location,
      profileObj.location,
      "",
    ),
    applicantAvatarUrl,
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
