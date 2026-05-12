/**
 * InitialsAvatar.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Reusable avatar component that renders a coloured square
 *              with the user's or client's initials. Used in the
 *              engagement table and wherever a profile image is absent.
 *
 * Props:
 *   @param {string} initials    - 1–3 character string to display (e.g. "AC").
 *   @param {string} colorClass  - Tailwind background colour class (e.g. "bg-blue-600").
 *   @param {'sm'|'md'|'lg'} [size='md'] - Avatar size variant.
 *
 * Size reference:
 *   sm → 28×28px, xs text
 *   md → 36×36px, sm text  (default)
 *   lg → 40×40px, sm text
 *
 * Usage:
 *   import InitialsAvatar from '@/components/common/InitialsAvatar';
 *   <InitialsAvatar initials="AC" colorClass="bg-blue-600" size="md" />
 */

/* ─────────────────────────────────────────────
   SIZE VARIANT MAP
   Maps the size prop to Tailwind dimension and
   text-size classes. Extend here to add new
   size variants without changing the component.
───────────────────────────────────────────── */
const SIZE_CLASSES = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-10 h-10 text-sm',
};

/* ─────────────────────────────────────────────
   INITIALS AVATAR COMPONENT
───────────────────────────────────────────── */
export default function InitialsAvatar({ initials, colorClass, size = 'md' }) {
  return (
    <div
      className={`
        ${SIZE_CLASSES[size]}
        ${colorClass}
        rounded-md flex items-center justify-center
        font-semibold text-white flex-shrink-0
      `}
    >
      {initials}
    </div>
  );
}
