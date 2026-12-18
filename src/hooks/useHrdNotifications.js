import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadHrdNotifications, subscribeRecruitmentSync } from '../data/jobs';
import { useTimedState } from './useTimedState';

/**
 * Subscribe to real-time HRD notifications (BroadcastChannel/storage/polling)
 * and manage unread counts + live toast alerts for the active applicant.
 */
export function useHrdNotifications(userEmail) {
  const [hrdNotifications, setHrdNotifications] = useState(() => loadHrdNotifications());
  const [seenNotifCount, setSeenNotifCount] = useState(() => loadHrdNotifications().length);
  const [liveToast, showLiveToast, clearLiveToast] = useTimedState(null, 4500);
  const prevNotifIdRef = useRef(hrdNotifications[0]?.id || null);

  useEffect(() => {
    const syncNotifications = () => {
      const nextNotifs = loadHrdNotifications();
      setHrdNotifications(nextNotifs);

      const newest = nextNotifs[0];
      if (newest && newest.id !== prevNotifIdRef.current) {
        prevNotifIdRef.current = newest.id;
        if (!newest.targetEmail || newest.targetEmail === userEmail) {
          showLiveToast(newest);
        }
      }
    };

    const unsubscribe = subscribeRecruitmentSync(syncNotifications);
    const interval = setInterval(syncNotifications, 15000);
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [showLiveToast, userEmail]);

  const relevantNotifications = useMemo(
    () => hrdNotifications.filter((n) => !n.targetEmail || n.targetEmail === userEmail),
    [hrdNotifications, userEmail],
  );

  const unreadNotifCount = Math.max(0, relevantNotifications.length - seenNotifCount);

  const markNotificationsSeen = useCallback(() => {
    clearLiveToast();
    setSeenNotifCount(relevantNotifications.length);
  }, [clearLiveToast, relevantNotifications.length]);

  return {
    relevantNotifications,
    unreadNotifCount,
    liveToast,
    clearLiveToast,
    markNotificationsSeen,
  };
}

