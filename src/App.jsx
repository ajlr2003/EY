/**
 * App.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Root application component. Composes the full-screen layout
 *              (Sidebar + Header + page area) and handles top-level client-side
 *              page routing via a switch statement on the active navigation item.
 *
 * Architecture:
 *   - No React Router — navigation is managed through a single `activeNav` state.
 *   - Adding a new page: add a case to renderPage() and an entry in NAV_ITEMS
 *     inside constants/navigation.js.
 *
 * Layout structure:
 *   <div root>
 *     <Sidebar />           ← fixed-width left column
 *     <div right-column>
 *       <Header />          ← top bar (search + workspace selector + actions)
 *       <div page-area>     ← scrollable main content
 *         {renderPage()}
 *       </div>
 *     </div>
 *   </div>
 */

import { useState } from 'react';

/* ── Layout components ── */
import Sidebar from './components/layout/Sidebar';
import Header  from './components/layout/Header';

/* ── Dashboard (Client Selection default view) ── */
import EngagementTable from './components/dashboard/EngagementTable';
import RightPanel      from './components/dashboard/RightPanel';

/* ── Page components ── */
import DataInputPage            from './components/pages/DataInputPage';
import DeliveryAccelerationPage from './components/pages/DeliveryAccelerationPage';
import EngagementInsightsPage   from './components/pages/EngagementInsightsPage';
import AIInsightsPage           from './components/pages/AIInsightsPage';
import DeckGenerationPage       from './components/pages/DeckGenerationPage';
import EngagementMemoryPage     from './components/pages/EngagementMemoryPage';

/* ── Navigation constants ── */
import { PAGES } from './constants/navigation';

/* ─────────────────────────────────────────────
   ROOT APP COMPONENT
───────────────────────────────────────────── */
export default function App() {
  /* Active page key — drives both sidebar highlight and content render */
  const [activeNav, setActiveNav] = useState(PAGES.CLIENT_SELECTION);

  /* ── Page renderer ──────────────────────────
     Maps the active nav key to the corresponding
     page component. Default renders the two-panel
     client selection dashboard.
  ─────────────────────────────────────────── */
  const renderPage = () => {
    switch (activeNav) {
      case PAGES.DATA_INPUT:
        return <DataInputPage />;

      case PAGES.AI_PROCESSING:
        return <DeliveryAccelerationPage />;

      case PAGES.EXECUTIVE_DASHBOARD:
        return <EngagementInsightsPage />;

      case PAGES.AI_INSIGHTS:
        return <AIInsightsPage />;

      case PAGES.DECK_GENERATION:
        return <DeckGenerationPage />;

      case PAGES.ENGAGEMENT_MEMORY:
        return <EngagementMemoryPage />;

      /* Default: Client Selection — table + right panel */
      default:
        return (
          <div
            className="flex flex-1 min-h-0"
            style={{ padding: '32px', gap: '32px', overflow: 'hidden' }}
          >
            {/* Main engagement table — takes remaining width */}
            <div style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
              <EngagementTable />
            </div>

            {/* Fixed-width right panel */}
            <div style={{ width: '384px', flexShrink: 0, overflowY: 'auto' }}>
              <RightPanel />
            </div>
          </div>
        );
    }
  };

  /* ── Root layout ────────────────────────────
     Full-viewport flex container. Sidebar is
     fixed width; the right column is fluid.
  ─────────────────────────────────────────── */
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: '#F3F4F6' }}>

      {/* Sidebar navigation */}
      <Sidebar activeItem={activeNav} onNavClick={setActiveNav} />

      {/* Right column: header bar + scrollable page content */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minWidth: 0 }}>

        {/* Top header bar — content changes per active page */}
        <Header activePage={activeNav} />

        {/* Page content area — overflow:auto enables inner scrolling */}
        <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
          {renderPage()}
        </div>

      </div>
    </div>
  );
}
