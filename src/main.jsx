/**
 * main.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Application entry point. Mounts the React root onto the
 *              #root DOM element defined in index.html, and imports all
 *              global stylesheets in the correct cascade order.
 *
 * Stylesheet import order (cascade matters):
 *   1. globals.css    — Tailwind directives, resets, body defaults, scrollbars
 *   2. utilities.css  — Custom utility classes (e.g. .card-glow)
 *   3. animations.css — @keyframe animation definitions
 */

import React from 'react';
import ReactDOM from 'react-dom/client';

/* ── Global stylesheets ── */
import './styles/globals.css';
import './styles/utilities.css';
import './styles/animations.css';

/* ── Root application component ── */
import App from './App.jsx';

/* ─────────────────────────────────────────────
   REACT ROOT MOUNT
   React 18 concurrent root. StrictMode enables
   additional development-time warnings and
   double-invocation of render functions.
───────────────────────────────────────────── */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
