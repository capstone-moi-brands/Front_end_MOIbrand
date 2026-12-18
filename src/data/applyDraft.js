const APPLY_DRAFT_KEY_PREFIX = 'moi_fresh_apply_draft_v1:';
const APPLY_RESUME_KEY_PREFIX = 'moi_fresh_apply_resume_v1:';
const IDB_NAME = 'moi_fresh_apply_drafts_db';
const IDB_STORE = 'resumes';
const IDB_VERSION = 1;

export function getApplyDraftScope(user, jobId) {
  const rawUser = user?.id ?? user?._id ?? user?.email ?? user?.name ?? '';
  const userKey = String(rawUser).trim().toLowerCase() || 'guest';
  const jobKey = String(jobId ?? '').trim() || 'unknown';
  return `${userKey}::${jobKey}`;
}

function getDraftKey(scope) {
  return `${APPLY_DRAFT_KEY_PREFIX}${scope}`;
}

function getResumeKey(scope) {
  return `${APPLY_RESUME_KEY_PREFIX}${scope}`;
}

function clampStep(value) {
  const num = Number(value);
  if (!Number.isInteger(num)) return 0;
  return Math.min(3, Math.max(0, num));
}

function dataUrlToFile(dataUrl, fileName, mimeType = 'application/pdf', lastModified = Date.now()) {
  if (typeof dataUrl !== 'string' || !dataUrl.includes(',')) return null;
  try {
    const [header, base64] = dataUrl.split(',');
    if (!base64) return null;
    const mimeMatch = header.match(/data:([^;]+)/);
    const resolvedType = mimeType || mimeMatch?.[1] || 'application/pdf';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], fileName || 'resume.pdf', {
      type: resolvedType,
      lastModified: Number(lastModified) || Date.now(),
    });
  } catch {
    return null;
  }
}

function openResumeDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveResumeToIdb(scope, file) {
  const db = await openResumeDb();
  if (!db) return;
  try {
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(
        {
          name: file.name,
          type: file.type || 'application/pdf',
          lastModified: file.lastModified || Date.now(),
          blob: file,
        },
        scope
      );
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Abaikan error IndexedDB
  } finally {
    db.close();
  }
}

async function loadResumeFromIdb(scope) {
  const db = await openResumeDb();
  if (!db) return null;
  try {
    const record = await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(scope);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (!record || !record.blob) return null;
    if (record.blob instanceof File) return record.blob;
    return new File([record.blob], record.name || 'resume.pdf', {
      type: record.type || 'application/pdf',
      lastModified: Number(record.lastModified) || Date.now(),
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
}

async function removeResumeFromIdb(scope) {
  const db = await openResumeDb();
  if (!db) return;
  try {
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(scope);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Abaikan error IndexedDB
  } finally {
    db.close();
  }
}

export function loadApplyDraft(user, jobId) {
  try {
    const scope = getApplyDraftScope(user, jobId);
    const raw = localStorage.getItem(getDraftKey(scope));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

    const dirtyProfileFields = Array.isArray(parsed.dirtyProfileFields)
      ? parsed.dirtyProfileFields.filter((item) => typeof item === 'string')
      : [];
    const profile =
      parsed.profile && typeof parsed.profile === 'object' && !Array.isArray(parsed.profile)
        ? parsed.profile
        : null;

    return {
      step: clampStep(parsed.step),
      dirtyProfileFields,
      profile,
      aiScreeningAgreed: Boolean(parsed.aiScreeningAgreed),
      resumeFileName: typeof parsed.resumeFileName === 'string' ? parsed.resumeFileName : '',
      coverText: typeof parsed.coverText === 'string' ? parsed.coverText : '',
      expectedSalary: typeof parsed.expectedSalary === 'string' ? parsed.expectedSalary : '',
      qualification: typeof parsed.qualification === 'string' ? parsed.qualification : '',
      willingness: Array.isArray(parsed.willingness)
        ? parsed.willingness.filter((item) => typeof item === 'string')
        : [],
      agreed: typeof parsed.agreed === 'boolean' ? parsed.agreed : true,
      updatedAt: Number(parsed.updatedAt) || 0,
    };
  } catch {
    return null;
  }
}

export function saveApplyDraft(user, jobId, draft) {
  try {
    const scope = getApplyDraftScope(user, jobId);
    const payload = {
      step: clampStep(draft?.step),
      dirtyProfileFields: Array.isArray(draft?.dirtyProfileFields)
        ? draft.dirtyProfileFields
        : [],
      profile: draft?.profile || null,
      aiScreeningAgreed: Boolean(draft?.aiScreeningAgreed),
      resumeFileName: typeof draft?.resumeFileName === 'string' ? draft.resumeFileName : '',
      coverText: typeof draft?.coverText === 'string' ? draft.coverText : '',
      expectedSalary: typeof draft?.expectedSalary === 'string' ? draft.expectedSalary : '',
      qualification: typeof draft?.qualification === 'string' ? draft.qualification : '',
      willingness: Array.isArray(draft?.willingness) ? draft.willingness : [],
      agreed: typeof draft?.agreed === 'boolean' ? draft.agreed : true,
      updatedAt: Date.now(),
    };
    localStorage.setItem(getDraftKey(scope), JSON.stringify(payload));
  } catch {
    // Abaikan error kuota localStorage
  }
}

export function loadApplyResumeSync(user, jobId) {
  try {
    const scope = getApplyDraftScope(user, jobId);
    const raw = localStorage.getItem(getResumeKey(scope));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return dataUrlToFile(
      parsed.dataUrl,
      parsed.name,
      parsed.type,
      parsed.lastModified
    );
  } catch {
    return null;
  }
}

export async function loadApplyResumeAsync(user, jobId) {
  const syncFile = loadApplyResumeSync(user, jobId);
  if (syncFile instanceof File) return syncFile;
  const scope = getApplyDraftScope(user, jobId);
  return loadResumeFromIdb(scope);
}

export function saveApplyResume(user, jobId, file, isStillValid = () => true) {
  if (!(file instanceof File)) return;
  const scope = getApplyDraftScope(user, jobId);
  const resumeKey = getResumeKey(scope);
  const reader = new FileReader();

  reader.onload = () => {
    if (!isStillValid()) return;
    if (typeof reader.result !== 'string') return;

    const record = {
      name: file.name,
      type: file.type || 'application/pdf',
      lastModified: file.lastModified || Date.now(),
      dataUrl: reader.result,
    };

    try {
      localStorage.setItem(resumeKey, JSON.stringify(record));
      removeResumeFromIdb(scope);
    } catch {
      // Jika file melebihi kuota localStorage, bersihkan key localStorage agar
      // tidak korup lalu simpan fallback ke IndexedDB.
      try {
        localStorage.removeItem(resumeKey);
      } catch {
        // Abaikan error storage
      }
      saveResumeToIdb(scope, file);
    }
  };

  reader.readAsDataURL(file);
}

export function removeApplyResume(user, jobId) {
  const scope = getApplyDraftScope(user, jobId);
  try {
    localStorage.removeItem(getResumeKey(scope));
  } catch {
    // Abaikan error storage
  }
  removeResumeFromIdb(scope);
}

export function clearApplyDraft(user, jobId) {
  const scope = getApplyDraftScope(user, jobId);
  try {
    localStorage.removeItem(getDraftKey(scope));
  } catch {
    // Abaikan error storage
  }
  removeApplyResume(user, jobId);
}

