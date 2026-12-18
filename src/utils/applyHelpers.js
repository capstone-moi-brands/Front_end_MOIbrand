import { parseJsonStringArray, toCleanStringList } from '../services/api';

export function normalizeStringList(value) {
  if (Array.isArray(value)) return toCleanStringList(value);
  const parsed = parseJsonStringArray(value);
  return parsed ? toCleanStringList(parsed) : [];
}

export function normalizeCareerList(value) {
  const arr = Array.isArray(value) ? value : parseJsonStringArray(value) || [];
  return arr
    .filter((item) => item && typeof item === 'object' && item.position && item.company)
    .map((item) => ({
      position: String(item.position).trim(),
      company: String(item.company).trim(),
      period: String(item.period || '').trim(),
      desc: String(item.desc || '').trim(),
    }));
}

export function resolveInitialProfile(snapshot, user) {
  const dirty = snapshot.dirtyFields;
  const draftProfile = snapshot.draft?.profile;
  return {
    applicantName:
      dirty.includes('name') && typeof draftProfile?.applicantName === 'string'
        ? draftProfile.applicantName
        : (user?.name || '').trim(),
    applicantLocation:
      dirty.includes('location') && typeof draftProfile?.applicantLocation === 'string'
        ? draftProfile.applicantLocation
        : (user?.location || '').trim(),
    applicantPhone:
      dirty.includes('phone') && typeof draftProfile?.applicantPhone === 'string'
        ? draftProfile.applicantPhone
        : (user?.phone || '').trim(),
    freshGrad:
      dirty.includes('freshGrad') && typeof draftProfile?.freshGrad === 'boolean'
        ? draftProfile.freshGrad
        : Boolean(user?.isFreshGraduate),
    careers: dirty.includes('careers')
      ? normalizeCareerList(draftProfile?.careers)
      : normalizeCareerList(user?.careerHistory),
    educations: dirty.includes('educations')
      ? normalizeStringList(draftProfile?.educations)
      : normalizeStringList(user?.education),
    certificates: dirty.includes('certificates')
      ? normalizeStringList(draftProfile?.certificates)
      : normalizeStringList(user?.certifications),
    skills: dirty.includes('skills')
      ? normalizeStringList(draftProfile?.skills)
      : normalizeStringList(user?.skills),
  };
}

export function buildSubmissionFormData({ job, values, applicantEmail, aiScreeningChoice, user }) {
  const formData = new FormData();
  const questionnaireAnswers = {
    expectedSalary: values.expectedSalary,
    qualification: values.qualification,
    willingness: values.willingness,
  };
  formData.append('jobId', job.id);
  formData.append('applicantName', values.applicantName);
  formData.append('applicantEmail', applicantEmail);
  formData.append('applicantPhone', values.applicantPhone);
  formData.append('applicantLocation', values.applicantLocation);
  formData.append('aiScreeningChoice', aiScreeningChoice);
  formData.append('screeningMethod', 'ai');
  formData.append('expectedSalary', values.expectedSalary);
  formData.append('qualification', values.qualification);
  formData.append('questionnaireAnswers', JSON.stringify(questionnaireAnswers));
  formData.append('status', 'Masuk');
  if (values.willingness.length) formData.append('willingness', values.willingness.join(', '));
  formData.append('coverLetter', values.coverText.trim());
  if (values.resumeFile instanceof File) formData.append('cv', values.resumeFile);
  const existingCvUrl = typeof user?.cvUrl === 'string' ? user.cvUrl.trim() : '';
  if (existingCvUrl) formData.append('cvUrl', existingCvUrl);
  return formData;
}

/**
 * Resize and compress a chosen profile photo file into a compact Data URL so
 * it persists reliably in PostgreSQL across ephemeral container restarts.
 */
export function compressAvatarDataUrl(file, maxDim = 320, quality = 0.82) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        resolve('');
        return;
      }
      if (typeof document === 'undefined') {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || maxDim) * scale));
        const height = Math.max(1, Math.round((img.height || maxDim) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed || rawDataUrl);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function syncServerProfileToForm({
  serverUser,
  dirty,
  hasPendingLocalPhoto = false,
  setValue,
  setApplicantEmail,
  setProfilePhoto,
  setEditingBanner,
  resolveUploadUrl,
}) {
  if (!dirty.has('name') && typeof serverUser.name === 'string') {
    setValue('applicantName', serverUser.name.trim());
  }
  if (!dirty.has('location') && typeof serverUser.location === 'string') {
    setValue('applicantLocation', serverUser.location.trim());
  }
  if (!dirty.has('phone') && typeof serverUser.phone === 'string') {
    setValue('applicantPhone', serverUser.phone.trim());
  }
  if (typeof serverUser.email === 'string' && serverUser.email.trim()) {
    setApplicantEmail(serverUser.email.trim());
  }
  if (!hasPendingLocalPhoto && serverUser.avatarUrl) {
    setProfilePhoto(resolveUploadUrl(serverUser.avatarUrl));
  }
  if (!dirty.has('freshGrad') && typeof serverUser.isFreshGraduate === 'boolean') {
    setValue('freshGrad', serverUser.isFreshGraduate);
  }
  const listMappings = [
    ['careers', serverUser.careerHistory, normalizeCareerList],
    ['educations', serverUser.education, normalizeStringList],
    ['certificates', serverUser.certifications, normalizeStringList],
    ['skills', serverUser.skills, normalizeStringList],
  ];
  listMappings.forEach(([field, raw, normalizer]) => {
    if (!dirty.has(field)) {
      const next = normalizer(raw);
      if (next.length > 0) setValue(field, next);
    }
  });
  if (!dirty.has('name') && !dirty.has('location') && !dirty.has('phone')) {
    const phoneOk = String(serverUser.phone || '').replace(/\D/g, '').length >= 8;
    setEditingBanner(
      !(Boolean((serverUser.name || '').trim()) && Boolean((serverUser.location || '').trim()) && phoneOk),
    );
  }
}

