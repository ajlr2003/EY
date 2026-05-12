/**
 * Header.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Top application header bar rendered on every page. Contains:
 *              - Global search input (left)
 *              - Workspace / active engagement selector (centre)
 *              - Context-sensitive action buttons (right) — swapped per active page
 *
 * Props:
 *   @param {string} activePage - Current page key (matches PAGES constant).
 *                                Drives the search placeholder text, workspace
 *                                label, and right-side action buttons.
 *
 * Design specs:
 *   - Height: 96px
 *   - Background: #FFFFFF with bottom border #E5E7EB
 *   - Search bar: 476×46px, borderRadius 2xl
 */

import { Search, X, ChevronDown, Download, Plus, ArrowRight, Moon, Bell, Play, Pause, XCircle, LayoutDashboard, Presentation, Zap } from 'lucide-react';
import { useState } from 'react';
import { PAGES, APEX_PAGES } from '../../constants/navigation';
import styles from './Header.module.css';

/* ─────────────────────────────────────────────
   ACTION BUTTON GROUPS
   Each function renders the right-side buttons
   for its corresponding page.
───────────────────────────────────────────── */

/* ── Engagement Memory header buttons ── */
function EngagementMemoryActions() {
  return (
    <div className={styles.actionGroup}>
      <button className={styles.iconBtn}><Moon size={17} strokeWidth={1.5} /></button>
      <button className={styles.iconBtn}><Bell size={17} strokeWidth={1.5} /></button>
      <button className={`${styles.outlineBtn}`}>
        <LayoutDashboard size={14} className="flex-shrink-0" />
        Dashboard
      </button>
      <button className={styles.primaryBtn}>
        <Zap size={13} className="flex-shrink-0" fill="#2E2E38" />
        Apply to Current
      </button>
    </div>
  );
}

/* ── Deck Generation header buttons ── */
function DeckGenerationActions() {
  return (
    <div className={styles.actionGroup}>
      <button className={styles.iconBtn}><Moon size={17} strokeWidth={1.5} /></button>
      <button className={styles.iconBtn}>
        <Bell size={17} strokeWidth={1.5} />
        <span className={styles.bellDot} />
      </button>
      <button className={styles.outlineBtn}>
        <LayoutDashboard size={14} className="flex-shrink-0" />
        Dashboard
      </button>
      <button className={styles.primaryBtn}>
        <Download size={14} className="flex-shrink-0" />
        Export Deck
      </button>
    </div>
  );
}

/* ── Client Selection header buttons ── */
function ClientSelectionActions() {
  return (
    <div className={styles.actionGroup}>
      <button className={`${styles.outlineBtn} ${styles.outlineBtnWide} ${styles.importWidth}`}>
        <Download size={15} className="flex-shrink-0" />
        Import Client List
      </button>
      <button className={`${styles.outlineBtn} ${styles.outlineBtnWide} ${styles.newClientWidth}`}>
        <Plus size={15} className="flex-shrink-0" />
        New Client
      </button>
      <button className={`${styles.primaryBtn} ${styles.primaryBtnPill}`}>
        Open Engagement
        <ArrowRight size={15} className="flex-shrink-0" />
      </button>
    </div>
  );
}

/* ── AI Insights header buttons ── */
function AIInsightsActions() {
  return (
    <div className={styles.actionGroup}>
      <button className={styles.iconBtn}><Moon size={17} strokeWidth={1.5} /></button>
      <button className={styles.iconBtn}><Bell size={17} strokeWidth={1.5} /></button>
      <button className={styles.outlineBtn}>
        <LayoutDashboard size={14} className="flex-shrink-0" />
        Dashboard
      </button>
      <button className={styles.primaryBtn}>
        <Presentation size={14} className="flex-shrink-0" />
        Generate Slides
      </button>
    </div>
  );
}

/* ── Delivery Acceleration header buttons ── */
function DeliveryAccelerationActions() {
  return (
    <div className={styles.actionGroup}>
      <button className={styles.outlineBtn}>
        <Pause size={13} className="flex-shrink-0" />
        Pause Delivery
      </button>
      <button className={styles.dangerBtn}>
        <XCircle size={13} className="flex-shrink-0" />
        Cancel Acceleration
      </button>
      <button className={`${styles.primaryBtn} ${styles.primaryBtnDark}`}>
        Go to Engagement Insights
        <ArrowRight size={14} className="flex-shrink-0" />
      </button>
    </div>
  );
}

/* ── Data Input header buttons ── */
function DataInputActions() {
  return (
    <div className={`${styles.actionGroup}`} style={{ gap: '12px' }}>
      <button className={styles.iconBtn}><Moon size={17} strokeWidth={1.5} /></button>
      <button className={styles.iconBtn}><Bell size={17} strokeWidth={1.5} /></button>
      <button className={styles.runBtn}>
        Run InfroneX Analysis
        <Play size={13} className="flex-shrink-0" fill="#2E2E38" />
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────
   HEADER COMPONENT
───────────────────────────────────────────── */
export default function Header({ activePage }) {
  const [searchValue, setSearchValue] = useState('');

  /* ── Workspace selector logic ── */
  const workspaceLabel = activePage === PAGES.AI_PROCESSING
    ? 'Active Engagement:'
    : 'Workspace:';

  const workspaceName = APEX_PAGES.includes(activePage)
    ? 'Apex Capital Group'
    : 'Global Financial Services';

  /* ── Search placeholder ── */
  const searchPlaceholder =
    activePage === PAGES.DECK_GENERATION   ? 'Search templates, slides, or engagement content...' :
    activePage === PAGES.ENGAGEMENT_MEMORY ? 'Search past engagements, frameworks, or assets...'  :
    'Search engagements, insights, or strategic recommend...';

  return (
    <header
      className={`bg-white border-b border-gray-200 flex-shrink-0 flex items-center justify-between ${styles.header}`}
    >
      {/* ── Search bar ── */}
      <div className={styles.searchWrapper}>
        <Search size={16} className={`text-gray-400 ${styles.searchIcon}`} />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder={searchPlaceholder}
          className={styles.searchInput}
        />
        <div className={styles.searchAdornment}>
          <button
            onClick={() => setSearchValue('')}
            aria-label="Clear search"
            className={styles.clearBtn}
          >
            <X size={10} />
          </button>
          <span className={styles.kbdBadge}>K</span>
        </div>
      </div>

      {/* ── Workspace / engagement selector ── */}
      <div className={styles.workspaceSelector}>
        <span className={styles.workspaceLabel}>{workspaceLabel}</span>
        <button className={styles.workspaceBtn}>
          {workspaceName}
          <ChevronDown size={15} className="text-[#71717A] flex-shrink-0" />
        </button>
      </div>

      {/* ── Context-sensitive right action buttons ── */}
      {activePage === PAGES.AI_PROCESSING       ? <DeliveryAccelerationActions /> :
       activePage === PAGES.DATA_INPUT          ? <DataInputActions />            :
       activePage === PAGES.AI_INSIGHTS         ? <AIInsightsActions />           :
       activePage === PAGES.DECK_GENERATION     ? <DeckGenerationActions />       :
       activePage === PAGES.ENGAGEMENT_MEMORY   ? <EngagementMemoryActions />     :
       <ClientSelectionActions />}
    </header>
  );
}
