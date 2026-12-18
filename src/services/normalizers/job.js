import { getJobMeta, syncVacancyFields } from "../../data/jobs";
import {
  firstDefined,
  firstISODate,
  firstNonEmptyList,
  pickList,
} from "./shared";

export function normalizeJob(raw) {
  if (!raw || typeof raw !== "object") return null;

  const id = firstDefined(raw.id, raw._id, raw.jobId);
  // Local metadata is only a fallback; backend values win.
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
        String(status).trim().toLowerCase(),
      );
    }
  }

  const quotaValue = Number(
    firstDefined(
      raw.quota,
      raw.totalSlot,
      raw.total_slot,
      raw.slots,
      raw.slot,
      meta.quota,
    ),
  );
  const filledValue = Number(
    firstDefined(
      raw.filledQuota,
      raw.filled_quota,
      raw.filledSlot,
      raw.filled_slot,
      raw.filled,
      meta.filled,
    ),
  );

  return syncVacancyFields({
    ...raw,
    id,
    name: firstDefined(
      raw.name,
      raw.brand,
      raw.brandName,
      raw.brand_name,
      raw.company,
      "MOI Brands",
    ),
    roleTitle: firstDefined(
      raw.roleTitle,
      raw.role_title,
      raw.title,
      raw.position,
      raw.role,
      "",
    ),
    company: firstDefined(
      raw.company,
      raw.companyName,
      raw.company_name,
      "PT Tangga Hijau Kreasi",
    ),
    department: firstDefined(raw.department, raw.division, raw.divisi, ""),
    isOpen,
    status: firstDefined(raw.status, raw.state, isOpen ? "open" : "closed"),
    priority: firstDefined(raw.priority, meta.priority, "new"),
    totalSlot: Number.isFinite(quotaValue) ? quotaValue : 1,
    filledSlot: Number.isFinite(filledValue) ? filledValue : 0,
    remainingSlot: firstDefined(raw.remainingSlot, raw.remaining_slot),
    openDateISO: firstISODate(
      raw.openDate,
      raw.openDateISO,
      raw.open_date_iso,
      raw.open_date,
      meta.openDate,
    ),
    deadlineISO: firstISODate(
      raw.closeDate,
      raw.close_date,
      raw.deadlineISO,
      raw.deadline_iso,
      raw.deadline,
      meta.closeDate,
    ),
    deadline: firstDefined(raw.deadline, ""),
    autoCloseByDeadline: firstDefined(
      raw.autoCloseByDeadline,
      raw.auto_close,
      meta.autoClose,
    ),
    workType: firstDefined(
      raw.jobType,
      raw.job_type,
      raw.workType,
      raw.work_type,
      raw.type,
      "Full time",
    ),
    address: firstDefined(raw.location, raw.address, raw.alamat, ""),
    postedAt: firstDefined(raw.postedAt, raw.posted_at, ""),
    applicantNote: firstDefined(raw.applicantNote, raw.applicant_note, ""),
    skills: firstNonEmptyList(raw.skills),
    jobDescription: firstNonEmptyList(
      raw.jobDescription,
      raw.job_description,
      raw.description,
      raw.responsibilities,
      raw.responsibility,
    ),
    specifications: firstNonEmptyList(
      raw.specifications,
      raw.specification,
      raw.requirements,
      raw.requirement,
      raw.qualifications,
    ),
    questionsPreview: firstNonEmptyList(raw.questionsPreview),
    companyIndustry: firstDefined(
      raw.companyIndustry,
      "Food & Beverage · MOI Fresh Group",
    ),
    companySize: firstDefined(raw.companySize, "50–200 karyawan"),
  });
}

export function normalizeJobList(result) {
  return pickList(result, ["jobs", "items", "results"])
    .map(normalizeJob)
    .filter(Boolean);
}

/**
 * Build the full POST/PUT /api/jobs payload so database columns stay intact
 * when HRD creates or updates a vacancy.
 */
export function buildJobPayload(job) {
  return {
    title: job.roleTitle,
    brand: job.name,
    department: job.department,
    quota: job.totalSlot,
    filledQuota: job.filledSlot,
    openDate: job.openDateISO,
    closeDate: job.deadlineISO,
    priority: job.priority,
    jobType: job.workType,
    location: job.address,
    isOpen: job.isOpen,
    description: job.jobDescription,
    requirements: job.specifications,
    status: job.isOpen ? "open" : "closed",
  };
}
