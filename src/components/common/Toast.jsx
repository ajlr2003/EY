/**
 * Toast.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Reusable toast notification component. Displays a temporary
 *              dark message bar fixed to the bottom-right corner of the
 *              viewport. Used across all pages for action feedback.
 *
 * Props:
 *   @param {string}   msg      - The message text to display.
 *   @param {Function} onClose  - Callback fired when the close (×) button is clicked.
 *
 * Usage:
 *   import Toast from '@/components/common/Toast';
 *   {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
 */

import { X } from 'lucide-react';

/* ─────────────────────────────────────────────
   TOAST COMPONENT
   Fixed-position notification bar that appears
   at the bottom-right of the screen.
───────────────────────────────────────────── */
export default function Toast({ msg, onClose }) {
  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        /* Fixed position — always visible regardless of scroll */
        position: 'fixed',
        bottom: '28px',
        right: '28px',
        zIndex: 9999,

        /* Visual style */
        backgroundColor: '#111827',
        color: '#fff',
        borderRadius: '12px',
        padding: '12px 18px',
        fontSize: '13px',
        fontWeight: 500,
        fontFamily: 'Inter, sans-serif',

        /* Layout */
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        maxWidth: '340px',

        /* Elevation */
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.22)',
      }}
    >
      {/* Message text */}
      <span style={{ flex: 1, lineHeight: 1.4 }}>{msg}</span>

      {/* Close button */}
      <button
        onClick={onClose}
        aria-label="Dismiss notification"
        style={{
          background: 'none',
          border: 'none',
          color: '#9CA3AF',
          cursor: 'pointer',
          padding: 0,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
