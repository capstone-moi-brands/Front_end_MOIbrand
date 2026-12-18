import {
  APPLICATIONS_STORAGE_KEY,
  HRD_NOTIFICATIONS_STORAGE_KEY,
  SYNC_CHANNEL_NAME,
  SYNC_EVENT_NAME,
  VACANCIES_STORAGE_KEY,
} from './constants';

export function emitRecruitmentSync(topic = 'all') {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage({ topic, at: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts
  }

  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail: { topic, at: Date.now() } }));
    }
  } catch {
    // Ignore custom event errors
  }
}

export function subscribeRecruitmentSync(onSync) {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (e) => {
    if (
      !e.key ||
      e.key === VACANCIES_STORAGE_KEY ||
      e.key === APPLICATIONS_STORAGE_KEY ||
      e.key === HRD_NOTIFICATIONS_STORAGE_KEY
    ) {
      onSync(e.key || 'storage');
    }
  };

  const handleCustom = (e) => {
    onSync(e?.detail?.topic || 'custom');
  };

  const handleVisibility = () => {
    if (document.visibilityState === 'visible') onSync('focus');
  };

  let channel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = (ev) => onSync(ev?.data?.topic || 'broadcast');
    }
  } catch {
    channel = null;
  }

  window.addEventListener('storage', handleStorage);
  window.addEventListener(SYNC_EVENT_NAME, handleCustom);
  window.addEventListener('focus', handleVisibility);
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(SYNC_EVENT_NAME, handleCustom);
    window.removeEventListener('focus', handleVisibility);
    document.removeEventListener('visibilitychange', handleVisibility);
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close error
      }
    }
  };
}

