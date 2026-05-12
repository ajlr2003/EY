/**
 * StatusBadge.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Reusable pill-shaped status indicator badge. Renders a
 *              coloured dot alongside a human-readable label based on the
 *              engagement's current delivery status.
 *
 * Supported statuses:
 *   - 'active'   → Green  — "Active Delivery"
 *   - 'pending'  → Amber  — "Pending Data Ingestion"
 *   - 'archived' → Grey   — "Archived"
 *
 * Props:
 *   @param {('active'|'pending'|'archived')} status - The engagement status key.
 *
 * Usage:
 *   import StatusBadge from '@/components/common/StatusBadge';
 *   <StatusBadge status={row.status} />
 */

/* ─────────────────────────────────────────────
   STATUS CONFIGURATION MAP
   Maps each status key to its display label
   and Tailwind colour classes. Adding a new
   status only requires a new entry here.
───────────────────────────────────────────── */
const STATUS_CONFIG = {
  active: {
    label: 'Active Delivery',
    className: 'bg-green-100 text-green-700 border border-green-200',
    dot: 'bg-green-500',
  },
  pending: {
    label: 'Pending Data Ingestion',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
    dot: 'bg-amber-500',
  },
  archived: {
    label: 'Archived',
    className: 'bg-gray-100 text-gray-500 border border-gray-200',
    dot: 'bg-gray-400',
  },
};

/* ─────────────────────────────────────────────
   STATUS BADGE COMPONENT
   Falls back to 'archived' styling for any
   unrecognised status value.
───────────────────────────────────────────── */
export default function StatusBadge({ status }) {
  /* Resolve config — default to 'archived' for safety */
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.archived;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${config.className}`}
    >
      {/* Coloured status dot */}
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />

      {/* Status label */}
      {config.label}
    </span>
  );
}
