/**
 * useToast.js
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Custom React hook that encapsulates toast notification state
 *              and behaviour. Provides a simple API to show a timed message
 *              and automatically clear it after a configurable duration.
 *
 * Returns:
 *   @returns {string|null}  toast       - Current toast message, or null if hidden.
 *   @returns {Function}     showToast   - Call with a message string to display toast.
 *   @returns {Function}     hideToast   - Manually dismiss the toast before timeout.
 *
 * Usage:
 *   import useToast from '@/hooks/useToast';
 *
 *   function MyPage() {
 *     const { toast, showToast, hideToast } = useToast();
 *     return (
 *       <>
 *         <button onClick={() => showToast('Action completed!')}>Click me</button>
 *         {toast && <Toast msg={toast} onClose={hideToast} />}
 *       </>
 *     );
 *   }
 */

import { useState, useCallback, useRef } from 'react';

/* ─────────────────────────────────────────────
   DEFAULT AUTO-DISMISS DURATION
   Toast messages auto-dismiss after 3 seconds
   unless a custom duration is passed.
───────────────────────────────────────────── */
const DEFAULT_DURATION_MS = 3000;

/* ─────────────────────────────────────────────
   useToast HOOK
───────────────────────────────────────────── */
export default function useToast(duration = DEFAULT_DURATION_MS) {
  /* Current toast message — null means no toast is visible */
  const [toast, setToast] = useState(null);

  /* Ref to store the auto-dismiss timer so it can be cleared on early hide */
  const timerRef = useRef(null);

  /**
   * showToast
   * Displays a toast message and schedules auto-dismiss.
   * Clears any existing timer before starting a new one.
   *
   * @param {string} message - The notification text to display.
   */
  const showToast = useCallback((message) => {
    /* Clear any previous auto-dismiss timer */
    if (timerRef.current) clearTimeout(timerRef.current);

    setToast(message);

    /* Schedule auto-dismiss */
    timerRef.current = setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, duration);
  }, [duration]);

  /**
   * hideToast
   * Immediately dismisses the toast and cancels the auto-dismiss timer.
   */
  const hideToast = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  return { toast, showToast, hideToast };
}
