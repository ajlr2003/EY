/**
 * RightPanel.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Fixed-width right sidebar rendered on the Client Selection page.
 *              Contains two stacked cards:
 *                1. Active Engagement card — client summary, KPI chips, intelligence feed,
 *                   and a "Launch Engagement Workspace" CTA.
 *                2. Delivery Acceleration Metrics card — two progress bar metrics.
 *
 * Design specs:
 *   - Width: 384px
 *   - Card 1 height: 559px
 *   - Card 2 height: 178px
 */

import { useState } from 'react';
import { Zap, MoreHorizontal, ArrowRight } from 'lucide-react';
import { intelligenceFeed } from '../../data/mockData';
import Toast from '../common/Toast';
import styles from './RightPanel.module.css';

/* ── Intelligence feed item ── */
function IntelligenceFeedItem({ item, isLast }) {
  return (
    <div className={styles.feedItem} style={{ gap: '12px' }}>
      <div className={styles.feedSpine}>
        <div className={`${styles.feedDot} ${item.dotColor}`} />
        {!isLast && <div className={styles.feedLine} />}
      </div>
      <div className={styles.feedContent} style={{ paddingBottom: isLast ? 0 : '16px' }}>
        <p className={styles.feedItemTitle}>{item.title}</p>
        <p className={styles.feedItemSub}>{item.subtitle}</p>
        {item.badge && (
          <div style={{ marginTop: '6px' }}>
            <span className={`${styles.feedBadge} ${item.badge.color === 'green' ? styles.feedBadgeGreen : styles.feedBadgeBlue}`}>
              <span className={`${styles.feedBadgeDot} ${item.badge.color === 'green' ? 'bg-green-500' : 'bg-blue-400'}`} />
              {item.badge.label}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RightPanel() {
  const [toast, setToast] = useState(null);
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  return (
    <aside className={styles.panel}>

      {/* ── Active Engagement Card ── */}
      <div className={`${styles.engagementCard} card-glow`}>
        <div className={styles.gradientBar} />

        <div className={styles.cardBody}>

          {/* Header */}
          <div className={styles.cardHeader}>
            <div>
              <div className={styles.activeEngagementBadge}>
                <Zap size={12} className="text-[#FFE600] fill-[#FFE600] flex-shrink-0" />
                <span className={styles.activeBadgeText}>Active Engagement</span>
              </div>
              <h2 className={styles.clientTitle}>Apex Capital Group</h2>
              <p className={styles.clientSubtitle}>Asset Management Transformation</p>
            </div>
            <button
              onClick={() => showToast('Engagement options: Export, Archive, Transfer Ownership')}
              className={styles.moreBtn}
            >
              <MoreHorizontal size={18} />
            </button>
          </div>

          {/* KPI chips */}
          <div className={styles.metricsRow}>
            <div className={styles.metricChip}>
              <p className={styles.metricLabel}>Engagement<br />Insights</p>
              <div className="flex items-baseline" style={{ gap: '4px' }}>
                <span className={styles.metricValue}>14</span>
                <span className={styles.metricUnit}>Generated</span>
              </div>
            </div>
            <div className={styles.metricChip}>
              <p className={styles.metricLabel}>Strategic<br />Recommendations</p>
              <div className="flex items-baseline" style={{ gap: '4px' }}>
                <span className={`${styles.metricValue} ${styles.metricValueGreen}`}>86%</span>
                <span className={styles.metricUnit}>Confidence</span>
              </div>
            </div>
          </div>

          {/* Intelligence Feed */}
          <div className={styles.feedSection}>
            <p className={styles.feedTitle}>Intelligence Feed</p>
            <div className={styles.feedList}>
              {intelligenceFeed.map((item, idx) => (
                <IntelligenceFeedItem
                  key={item.id}
                  item={item}
                  isLast={idx === intelligenceFeed.length - 1}
                />
              ))}
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={() => showToast('Launching Apex Capital Group workspace...')}
            className={styles.ctaBtn}
          >
            Launch Engagement Workspace
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}

      {/* ── Delivery Acceleration Metrics Card ── */}
      <div className={`${styles.metricsCard} card-glow`}>
        <p className={styles.metricsCardTitle}>Delivery Acceleration Metrics</p>
        <div className={styles.metricBarRow}>
          {/* Processing Capacity */}
          <div>
            <div className={styles.metricBarHeader}>
              <span className={styles.metricBarLabel}>Processing Capacity</span>
              <span className={styles.metricBarValue}>42%</span>
            </div>
            <div className={styles.barTrack}>
              <div className={`${styles.barFill} ${styles.barBlue}`} style={{ width: '42%' }} />
            </div>
          </div>

          {/* Knowledge Base Utilization */}
          <div>
            <div className={styles.metricBarHeader}>
              <span className={styles.metricBarLabel}>Knowledge Base Utilization</span>
              <span className={styles.metricBarValue}>8.4 GB</span>
            </div>
            <div className={styles.barTrack}>
              <div className={`${styles.barFill} ${styles.barYellow}`} style={{ width: '68%' }} />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
