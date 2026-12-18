import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Manage transient UI state (such as toast notices or error banners) that
 * resets back to `initialValue` after `durationMs` milliseconds.
 */
export function useTimedState(initialValue = '', durationMs = 2800) {
  const [value, setValue] = useState(initialValue);
  const timerRef = useRef(null);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setValue(initialValue);
  }, [initialValue]);

  const show = useCallback(
    (nextValue, customDurationMs = durationMs) => {
      setValue(nextValue);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setValue(initialValue);
      }, customDurationMs);
    },
    [durationMs, initialValue],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return [value, show, clear];
}

