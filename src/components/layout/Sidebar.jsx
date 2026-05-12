/**
 * Sidebar.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Fixed-width left navigation sidebar. Renders the company logo,
 *              vertical navigation menu, utility icon buttons, and the logged-in
 *              user profile card at the bottom.
 *
 * Props:
 *   @param {string}   activeItem  - The currently active page key (matches PAGES constant).
 *   @param {Function} onNavClick  - Callback fired with the clicked page key.
 *
 * Design specs:
 *   - Width: 268px
 *   - Background: #2E2E38 (EY dark navy)
 *   - Active item: #434138 bg + yellow left accent bar + yellow icon/text
 */

import {
  Users, UploadCloud, Cpu, PieChart,
  Lightbulb, Presentation, Archive,
  HelpCircle, Settings,
} from 'lucide-react';

import { PAGES } from '../../constants/navigation';
import styles from './Sidebar.module.css';

/* ─────────────────────────────────────────────
   NAVIGATION ITEMS CONFIG
───────────────────────────────────────────── */
const NAV_ITEMS = [
  { id: PAGES.CLIENT_SELECTION,    Icon: Users        },
  { id: PAGES.DATA_INPUT,          Icon: UploadCloud  },
  { id: PAGES.AI_PROCESSING,       Icon: Cpu          },
  { id: PAGES.EXECUTIVE_DASHBOARD, Icon: PieChart     },
  { id: PAGES.AI_INSIGHTS,         Icon: Lightbulb    },
  { id: PAGES.DECK_GENERATION,     Icon: Presentation },
  { id: PAGES.ENGAGEMENT_MEMORY,   Icon: Archive      },
];

/* ─────────────────────────────────────────────
   SIDEBAR COMPONENT
───────────────────────────────────────────── */
export default function Sidebar({ activeItem, onNavClick }) {
  return (
    <aside className={styles.sidebar}>

      {/* ── Logo area ── */}
      <div className={styles.logoArea}>
        <img
          src="/LOGO.png"
          alt="InfroneX logo"
          className={styles.logo}
        />
      </div>

      {/* ── Navigation menu ── */}
      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ id, Icon }) => {
          const isActive = activeItem === id;
          return (
            <button
              key={id}
              onClick={() => onNavClick(id)}
              title={id}
              className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
            >
              {/* Yellow left accent bar — active only */}
              {isActive && <span className={styles.accentBar} />}

              {/* Page icon */}
              <Icon
                size={20}
                strokeWidth={isActive ? 2 : 1.5}
                className={styles.navIcon}
                style={{ color: isActive ? '#FFE700' : '#8B8FA8' }}
              />

              {/* Page label */}
              <span className={`${styles.navLabel} ${isActive ? styles.navLabelActive : ''}`}>
                {id}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ── Bottom utility bar ── */}
      <div className={styles.bottomBar}>

        {/* Utility icon buttons — Help and Settings */}
        <div className={styles.utilityRow}>
          {[
            { Icon: HelpCircle, label: 'Help' },
            { Icon: Settings,   label: 'Settings' },
          ].map(({ Icon, label }) => (
            <button key={label} title={label} className={styles.utilityBtn}>
              <Icon size={16} strokeWidth={1.5} />
            </button>
          ))}
        </div>

        {/* User profile card */}
        <div className={styles.profile}>
          <div className={styles.avatar}>
            <span className={styles.avatarInitials}>AM</span>
          </div>
          <div className={styles.profileText}>
            <p className={styles.profileName}>Alex Mercer</p>
            <p className={styles.profileRole}>Partner</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
