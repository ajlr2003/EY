/**
 * navigation.js
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Centralised navigation configuration. Defines all sidebar
 *              navigation items, their display labels, and associated
 *              Lucide icon identifiers. Imported by Sidebar.jsx and App.jsx.
 *
 * Adding a new page:
 *   1. Add an entry to NAV_ITEMS below.
 *   2. Add a corresponding case to the renderPage() switch in App.jsx.
 *   3. Add a header action component in Header.jsx if needed.
 */

/* ─────────────────────────────────────────────
   PAGE NAME CONSTANTS
   Single source of truth for all page/route
   identifiers. Using constants avoids magic
   strings scattered across the codebase.
───────────────────────────────────────────── */
export const PAGES = {
  CLIENT_SELECTION:    'Client Selection',
  DATA_INPUT:          'Data Input & Upload',
  AI_PROCESSING:       'AI Processing',
  EXECUTIVE_DASHBOARD: 'Executive Dashboard',
  AI_INSIGHTS:         'AI Insights',
  DECK_GENERATION:     'Deck Generation',
  ENGAGEMENT_MEMORY:   'Engagement Memory',
};

/**
 * WORKSPACE_LABEL
 * Maps page names to the workspace selector label shown in the header.
 * Pages listed under APEX_PAGES show "Active Engagement:" as the label.
 */
export const APEX_PAGES = [
  PAGES.DATA_INPUT,
  PAGES.AI_PROCESSING,
  PAGES.AI_INSIGHTS,
  PAGES.DECK_GENERATION,
  PAGES.ENGAGEMENT_MEMORY,
];

/* ─────────────────────────────────────────────
   NAVIGATION ITEMS
   Ordered array consumed by Sidebar.jsx to
   render the vertical navigation menu.
   'icon' values correspond to Lucide icon names.
───────────────────────────────────────────── */
export const NAV_ITEMS = [
  { id: PAGES.CLIENT_SELECTION,    icon: 'Users'        },
  { id: PAGES.DATA_INPUT,          icon: 'UploadCloud'  },
  { id: PAGES.AI_PROCESSING,       icon: 'Cpu'          },
  { id: PAGES.EXECUTIVE_DASHBOARD, icon: 'PieChart'     },
  { id: PAGES.AI_INSIGHTS,         icon: 'Lightbulb'    },
  { id: PAGES.DECK_GENERATION,     icon: 'Presentation' },
  { id: PAGES.ENGAGEMENT_MEMORY,   icon: 'Archive'      },
];
