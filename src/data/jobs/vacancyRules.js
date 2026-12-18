import { getBrandMeta } from './constants';
import { addDaysISO, formatIndoDate, getTodayISO, parseIndoDateToISO } from './dates';

export function isDeadlineExpired(job, todayISO = getTodayISO()) {
  if (!job?.deadlineISO || !/^\d{4}-\d{2}-\d{2}$/.test(job.deadlineISO)) return false;
  return job.deadlineISO < todayISO;
}

export function isScheduledBeforeOpen(job, todayISO = getTodayISO()) {
  if (!job?.openDateISO || !/^\d{4}-\d{2}-\d{2}$/.test(job.openDateISO)) return false;
  return job.openDateISO > todayISO;
}

// Single source of truth: menentukan apakah lowongan benar-benar tayang di Portal Pelamar
export function isVacancyPublished(job, todayISO = getTodayISO()) {
  if (!job || !job.isOpen) return false;
  if ((job.remainingSlot ?? 0) <= 0) return false;
  if (isScheduledBeforeOpen(job, todayISO)) return false;
  if (job.autoCloseByDeadline !== false && isDeadlineExpired(job, todayISO)) return false;
  return true;
}

export function getVacancyHiddenReason(job, todayISO = getTodayISO()) {
  if (!job) return 'Data tidak tersedia';
  if ((job.remainingSlot ?? 0) <= 0) return 'Kuota penuh (0 slot tersisa)';
  if (job.autoCloseByDeadline !== false && isDeadlineExpired(job, todayISO)) {
    return 'Lewat tanggal tutup (auto-tutup)';
  }
  if (isScheduledBeforeOpen(job, todayISO)) {
    return `Jadwal buka: ${formatIndoDate(job.openDateISO)}`;
  }
  if (!job.isOpen) return 'Status disetel Ditutup';
  return '';
}

export function syncVacancyFields(rawJob) {
  const brandMeta = getBrandMeta(rawJob.name);
  const totalSlot = Math.max(1, Number(rawJob.totalSlot) || 1);

  let filledSlot;
  if (typeof rawJob.filledSlot === 'number' && !Number.isNaN(rawJob.filledSlot)) {
    filledSlot = Math.min(totalSlot, Math.max(0, rawJob.filledSlot));
  } else if (typeof rawJob.remainingSlot === 'number' && !Number.isNaN(rawJob.remainingSlot)) {
    filledSlot = Math.min(totalSlot, Math.max(0, totalSlot - rawJob.remainingSlot));
  } else {
    filledSlot = 0;
  }

  const remainingSlot = Math.max(0, totalSlot - filledSlot);
  const deadlineISO =
    typeof rawJob.deadlineISO === 'string'
      ? rawJob.deadlineISO
      : parseIndoDateToISO(rawJob.deadline);
  const openDateISO =
    typeof rawJob.openDateISO === 'string' && rawJob.openDateISO
      ? rawJob.openDateISO
      : addDaysISO(-3);
  const autoCloseByDeadline =
    typeof rawJob.autoCloseByDeadline === 'boolean' ? rawJob.autoCloseByDeadline : true;

  const formattedDeadline = deadlineISO
    ? formatIndoDate(deadlineISO)
    : rawJob.deadline || 'Ditutup';

  const expired = isDeadlineExpired({ deadlineISO });
  let isOpen = Boolean(rawJob.isOpen);

  if (remainingSlot === 0) {
    isOpen = false;
  }
  if (autoCloseByDeadline && expired) {
    isOpen = false;
  }

  return {
    ...rawJob,
    logo: rawJob.logo || brandMeta.logo,
    accent: rawJob.accent || brandMeta.accent,
    borderGlow: rawJob.borderGlow || brandMeta.borderGlow,
    totalSlot,
    filledSlot,
    remainingSlot,
    openDateISO,
    deadlineISO,
    deadline: isOpen ? formattedDeadline : deadlineISO ? formattedDeadline : 'Ditutup',
    autoCloseByDeadline,
    isOpen,
  };
}

