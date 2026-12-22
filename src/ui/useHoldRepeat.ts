import { useCallback, useEffect, useRef } from 'react';

/** Ținând apăsat pe butonul de upgrade, nivelurile se cumpără unul după altul. */
const HOLD_DELAY_MS = 380;
const HOLD_EVERY_MS = 90;

/**
 * Pornește acțiunea la apăsare și o repetă cât timp degetul stă pe buton. `start` se leagă de `onPressIn`,
 * `stop` de `onPressOut` (care vine și când sistemul întrerupe atingerea).
 */
export function useHoldRepeat(action: () => void) {
  const latest = useRef(action);
  latest.current = action;
  const timers = useRef<{ delay?: ReturnType<typeof setTimeout>; repeat?: ReturnType<typeof setInterval> }>({});
  const stop = useCallback(() => {
    clearTimeout(timers.current.delay);
    clearInterval(timers.current.repeat);
    timers.current = {};
  }, []);
  useEffect(() => stop, [stop]);
  const start = useCallback(() => {
    stop();
    latest.current();
    timers.current.delay = setTimeout(() => {
      timers.current.repeat = setInterval(() => latest.current(), HOLD_EVERY_MS);
    }, HOLD_DELAY_MS);
  }, [stop]);
  return { start, stop };
}
