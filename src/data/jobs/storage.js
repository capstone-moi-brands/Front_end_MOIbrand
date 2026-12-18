import {
  isPlainObject,
  readStorageJson,
  removeStorageKey,
  writeStorageJson,
} from '../../utils/storage';
import {
  APPLICATIONS_STORAGE_KEY,
  HRD_NOTIFICATIONS_STORAGE_KEY,
  JOB_META_STORAGE_KEY,
  LEGACY_VACANCIES_STORAGE_KEY,
  VACANCIES_STORAGE_KEY,
  getBrandMeta,
} from './constants';
import { DEFAULT_APPLICATIONS } from './defaultApplications';
import { BASE_JOB_MAP } from './defaultVacancies';
import { emitRecruitmentSync } from './syncChannel';
import { syncVacancyFields } from './vacancyRules';

export function loadVacancies() {
  const savedV2 = readStorageJson(VACANCIES_STORAGE_KEY, null, Array.isArray);
  if (savedV2) {
    return savedV2.map((item) => {
      const base = BASE_JOB_MAP.get(item.id) || {};
      return syncVacancyFields({
        ...base,
        ...item,
        logo: getBrandMeta(item.name || base.name).logo,
      });
    });
  }

  const savedV1 = readStorageJson(LEGACY_VACANCIES_STORAGE_KEY, null, Array.isArray);
  if (savedV1 && savedV1.length > 0) {
    return savedV1.map((item) => {
      const base = BASE_JOB_MAP.get(item.id) || {};
      return syncVacancyFields({
        ...base,
        ...item,
        isOpen: typeof item.isOpen === 'boolean' ? item.isOpen : base.isOpen,
        logo: getBrandMeta(item.name || base.name).logo,
      });
    });
  }

  return [];
}

export function saveVacancies(vacancies) {
  const serializable = vacancies.map((v) => {
    const synced = syncVacancyFields(v);
    const { logo: _logo, ...rest } = synced;
    return rest;
  });
  writeStorageJson(VACANCIES_STORAGE_KEY, serializable);
  emitRecruitmentSync('vacancies');
}

export function loadJobMetaMap() {
  return readStorageJson(JOB_META_STORAGE_KEY, {}, isPlainObject);
}

export function getJobMeta(jobId) {
  if (jobId === undefined || jobId === null || jobId === '') return {};
  const meta = loadJobMetaMap()[String(jobId)];
  return isPlainObject(meta) ? meta : {};
}

export function saveJobMeta(jobId, partialMeta = {}) {
  if (jobId === undefined || jobId === null || jobId === '') return;
  const map = loadJobMetaMap();
  const key = String(jobId);
  const prev = isPlainObject(map[key]) ? map[key] : {};
  const next = { ...prev };
  Object.entries(partialMeta).forEach(([field, value]) => {
    if (value !== undefined) next[field] = value;
  });
  map[key] = next;
  writeStorageJson(JOB_META_STORAGE_KEY, map);
}

export function jobMetaFromVacancy(job) {
  if (!job) return null;
  return {
    quota: Math.max(1, Number(job.totalSlot) || 1),
    filled: Math.max(0, Number(job.filledSlot) || 0),
    priority: job.priority || 'new',
    openDate: typeof job.openDateISO === 'string' ? job.openDateISO : '',
    closeDate: typeof job.deadlineISO === 'string' ? job.deadlineISO : '',
    autoClose: job.autoCloseByDeadline !== false,
  };
}

export function clearJobMeta() {
  removeStorageKey(JOB_META_STORAGE_KEY);
}

export function loadApplications() {
  return readStorageJson(APPLICATIONS_STORAGE_KEY, DEFAULT_APPLICATIONS, Array.isArray);
}

export function saveApplications(apps) {
  writeStorageJson(APPLICATIONS_STORAGE_KEY, apps);
  emitRecruitmentSync('applications');
}

export function addApplication(application) {
  const current = loadApplications();
  const updated = [application, ...current];
  saveApplications(updated);
  return updated;
}

export function loadHrdNotifications() {
  return readStorageJson(HRD_NOTIFICATIONS_STORAGE_KEY, [], Array.isArray);
}

export function saveHrdNotifications(list) {
  writeStorageJson(HRD_NOTIFICATIONS_STORAGE_KEY, list.slice(0, 20));
  emitRecruitmentSync('notifications');
}

export function pushHrdNotification({ title, message, type = 'info', targetEmail = '', jobId = '' }) {
  const current = loadHrdNotifications();
  const nowLabel = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const entry = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    message,
    type, // 'closing' | 'urgent' | 'open' | 'status' | 'broadcast'
    targetEmail: targetEmail.trim().toLowerCase(),
    jobId,
    timeLabel: nowLabel,
    createdAt: Date.now(),
  };
  saveHrdNotifications([entry, ...current]);
  return entry;
}

