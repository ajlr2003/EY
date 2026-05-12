/**
 * EngagementInsightsPage.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Executive Dashboard / Engagement Insights page. Presents a
 *              high-level view of the active engagement's performance. Contains:
 *                - KPI summary strip (time saved, revenue at risk, AI confidence)
 *                - Margin Analysis chart with "6 Months" / "Quarterly" toggle
 *                - Strategic Delivery Plan with expandable phase list
 *                - Recent activity timeline
 *
 * Interactivity:
 *   - Chart tab toggle re-renders SVG bars from different data sets
 *   - "View Full Plan" expands a hidden Phase 4 row
 *   - Action buttons fire toast notifications
 */

import { useState } from 'react'
import { Clock, Zap, Layers, CheckCheck, TrendingUp, FileText, ArrowRight, Calendar, RefreshCw, X } from 'lucide-react'
import styles from './EngagementInsightsPage.module.css'

function Toast({ msg, onClose }) {
  return (
    <div style={{
      position: 'fixed', bottom: '28px', right: '28px', zIndex: 9999,
      backgroundColor: '#111827', color: '#fff', borderRadius: '12px',
      padding: '12px 18px', fontSize: '13px', fontWeight: 500,
      display: 'flex', alignItems: 'center', gap: '12px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.22)', maxWidth: '340px',
    }}>
      <span style={{ flex: 1 }}>{msg}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: 0 }}>
        <X size={14} />
      </button>
    </div>
  )
}

function ImpactCard({ icon, value, valueSuffix, valueColor, label }) {
  return (
    <div className={`card-glow ${styles.impactCard}`}>
      <div className={styles.impactIcon}>{icon}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '6px' }}>
        <span className={styles.impactValue} style={valueColor ? { color: valueColor } : undefined}>
          {value}
        </span>
        {valueSuffix && (
          <span className={styles.impactSuffix}>{valueSuffix}</span>
        )}
      </div>
      <p className={styles.impactLabel2}>{label}</p>
    </div>
  )
}

function ImperativeItem({ iconBg, icon, title, badge, badgeColor, badgeBg, desc, dotColor, metric1Label, metric1Val, metric2Label, metric2Val, isLast }) {
  return (
    <div className={`${styles.imperativeItem} ${isLast ? styles.imperativeItemLast : ''}`}>
      <div className={styles.imperativeRow}>
        <div className={styles.imperativeTitleRow}>
          <div className={styles.imperativeIcon} style={{ backgroundColor: iconBg }}>
            {icon}
          </div>
          <span className={styles.imperativeTitle}>{title}</span>
        </div>
        <span className={styles.imperativeBadge} style={{ color: badgeColor, backgroundColor: badgeBg }}>
          {badge}
        </span>
      </div>
      <p className={styles.imperativeDesc}>{desc}</p>
      <div className={styles.imperativeMeta}>
        <span className={styles.metaDotSmall} style={{ backgroundColor: dotColor }} />
        <span style={{ color: '#6B7280' }}>
          {metric1Label}: <strong style={{ color: '#111827', fontWeight: 600 }}>{metric1Val}</strong>
        </span>
        <span className={styles.metaDot}>·</span>
        <span style={{ color: '#6B7280' }}>
          {metric2Label}: <strong style={{ color: '#111827', fontWeight: 600 }}>{metric2Val}</strong>
        </span>
      </div>
    </div>
  )
}

function PhaseItem({ dotColor, dim, title, desc, badgeIcon, badgeText, badgeBg, badgeColor, isLast }) {
  return (
    <div className={styles.phaseItem}>
      <div className={styles.phaseSpine}>
        <div className={styles.phaseDot} style={{ backgroundColor: dotColor }} />
        {!isLast && <div className={styles.phaseLine} />}
      </div>
      <div className={styles.phaseContent} style={{ paddingBottom: isLast ? 0 : '6px' }}>
        <p className={`${styles.phaseTitle} ${dim ? styles.phaseTitleDim : ''}`}>{title}</p>
        <p className={`${styles.phaseDesc} ${dim ? styles.phaseDescDim : ''}`}>{desc}</p>
        <span className={styles.phaseBadge} style={{ backgroundColor: badgeBg, color: badgeColor }}>
          {badgeIcon}
          {badgeText}
        </span>
      </div>
    </div>
  )
}

const CHART_DATA = {
  '6 Months': {
    labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    projected: [42, 48, 54, 58, 63, 68],
    actual:    [38, 51, 57, 61, 60, 72],
  },
  'Quarterly': {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    projected: [44, 56, 62, 71],
    actual:    [40, 58, 67, 74],
  },
}

function MarginChart({ tab }) {
  const d = CHART_DATA[tab]
  const max = Math.max(...d.projected, ...d.actual) * 1.15
  const H = 120
  return (
    <div style={{ height: H + 28, position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: tab === 'Quarterly' ? '28px' : '14px', height: H, paddingBottom: 0, justifyContent: 'center' }}>
        {d.labels.map((label, i) => (
          <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}>
            <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end' }}>
              <div style={{ width: tab === 'Quarterly' ? 22 : 14, height: (d.projected[i] / max) * H, backgroundColor: '#E5E7EB', borderRadius: '3px 3px 0 0', transition: 'height 0.4s' }} />
              <div style={{ width: tab === 'Quarterly' ? 22 : 14, height: (d.actual[i] / max) * H, backgroundColor: '#FFE700', borderRadius: '3px 3px 0 0', transition: 'height 0.4s' }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: tab === 'Quarterly' ? '28px' : '14px', justifyContent: 'center', marginTop: '6px' }}>
        {d.labels.map(l => (
          <span key={l} style={{ fontSize: '10px', color: '#9CA3AF', fontWeight: 600, width: tab === 'Quarterly' ? 48 : 30, textAlign: 'center' }}>{l}</span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '8px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#9CA3AF' }}>
          <span style={{ width: 8, height: 8, backgroundColor: '#E5E7EB', borderRadius: 2, display: 'inline-block' }} />Projected
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#9CA3AF' }}>
          <span style={{ width: 8, height: 8, backgroundColor: '#FFE700', borderRadius: 2, display: 'inline-block' }} />Actual
        </span>
      </div>
    </div>
  )
}

export default function EngagementInsightsPage() {
  const [activeTab, setActiveTab] = useState('6 Months')
  const [toast, setToast] = useState(null)
  const [planExpanded, setPlanExpanded] = useState(false)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <div className={styles.page}>
      <div className={styles.inner}>

        {/* ── Page title ── */}
        <div className={styles.pageTitle}>
          <h1 className={styles.pageTitleText}>Executive Summary</h1>
          <div className={styles.pageTitleMeta}>
            <span className={styles.metaText}>Strategic insights and delivery acceleration metrics.</span>
            <span className={styles.metaDot}>·</span>
            <span className={styles.instantBadge}>
              <Zap size={12} fill="#16A34A" color="#16A34A" />
              Instantly generated
            </span>
          </div>
        </div>

        {/* ── Hero quote card ── */}
        <div className={styles.heroCard}>
          <span className={styles.heroWatermark}>"</span>
          <div className={styles.heroBadgeRow}>
            <span className={styles.heroBadge}>Ready for Partner Review</span>
          </div>
          <p className={styles.heroQuote}>
            Immediate opportunity to unlock{' '}
            <span className={styles.heroHighlight}>$8.5M</span>
            {' '}through targeted EMEA licensing realignment.
          </p>
        </div>

        {/* ── Engagement Impact Summary ── */}
        <p className={styles.impactLabel}>Engagement Impact Summary</p>
        <div className={styles.impactGrid}>
          <ImpactCard
            icon={<Clock size={28} color="#9CA3AF" strokeWidth={1.5} />}
            value="18" valueSuffix="hrs"
            label="saved in this engagement"
          />
          <ImpactCard
            icon={<Zap size={28} color="#22C55E" fill="#22C55E" strokeWidth={1.5} />}
            value="+40%" valueColor="#22C55E"
            label="faster delivery"
          />
          <ImpactCard
            icon={<Layers size={28} color="#3B82F6" strokeWidth={1.5} />}
            value="6"
            label="similar projects leveraged"
          />
          <ImpactCard
            icon={<CheckCheck size={28} color="#7C3AED" strokeWidth={1.5} />}
            value="100%"
            label="Client-ready output generated instantly"
          />
        </div>

        {/* ── Two-column section ── */}
        <div className={styles.twoCol}>

          {/* LEFT: Strategic Imperatives */}
          <div className={`card-glow ${styles.card}`}>
            <div className={styles.cardHeader}>
              <div>
                <h2 className={styles.cardTitle}>Strategic Imperatives</h2>
                <p className={styles.cardSub}>Auto-synced with engagement data</p>
              </div>
              <button
                onClick={() => showToast('Opening full Strategic Imperatives view...')}
                className={styles.cardIconBtn}
              >
                <ArrowRight size={16} color="#374151" />
              </button>
            </div>

            <ImperativeItem
              iconBg="#EFF6FF" icon={<TrendingUp size={17} color="#2563EB" strokeWidth={2} />}
              title="Vendor Consolidation"
              badge="High Impact" badgeColor="#15803D" badgeBg="#DCFCE7"
              desc="Consolidate 14 regional vendors to 3 global partners to streamline operations."
              dotColor="#22C55E"
              metric1Label="Confidence" metric1Val="94%"
              metric2Label="Est. Value" metric2Val="$2.1M"
            />
            <ImperativeItem
              iconBg="#F5F3FF" icon={<Layers size={17} color="#7C3AED" strokeWidth={2} />}
              title="Cloud Migration Delay"
              badge="Risk Alert" badgeColor="#DC2626" badgeBg="#FEF2F2"
              desc="Phase 2 migration is tracking 3 weeks behind schedule, impacting Q3 deliverables."
              dotColor="#F87171"
              metric1Label="Confidence" metric1Val="88%"
              metric2Label="Impact" metric2Val="Medium"
            />
            <ImperativeItem
              iconBg="#FFF7ED" icon={<FileText size={17} color="#EA580C" strokeWidth={2} />}
              title="License Renegotiation"
              badge="Opportunity" badgeColor="#92400E" badgeBg="#FEF3C7"
              desc="Microsoft EA renewal due in 90 days. Leverage current usage data for leverage."
              dotColor="#22C55E"
              metric1Label="Confidence" metric1Val="91%"
              metric2Label="Est. Value" metric2Val="$850k"
              isLast
            />
          </div>

          {/* RIGHT column */}
          <div className={styles.rightCol}>

            {/* Licensing Realignment Roadmap */}
            <div className={`card-glow ${styles.card}`}>
              <div className={styles.cardHeader}>
                <div>
                  <h2 className={styles.cardTitle}>Licensing Realignment Roadmap</h2>
                  <p className={styles.cardSub}>Key milestones for $8.5M capture</p>
                </div>
                <button onClick={() => setPlanExpanded(v => !v)} className={styles.planTextBtn}>
                  {planExpanded ? 'Collapse' : 'View Full Plan'}{' '}
                  <ArrowRight size={13} style={{ transform: planExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>
              </div>

              <div className={styles.phaseList}>
                <PhaseItem
                  dotColor="#FFE700"
                  title="Phase 1: Discovery Complete"
                  desc="Initial data ingestion and stakeholder interviews concluded successfully. Baseline established across 4 EMEA regions."
                  badgeIcon={<Calendar size={11} />}
                  badgeText="Completed Oct 12"
                  badgeBg="#F3F4F6" badgeColor="#6B7280"
                />
                <PhaseItem
                  dotColor="#3B82F6"
                  title="Phase 2: Analysis (Current Focus)"
                  desc="AI processing of financial models and contract extraction underway. Identifying redundant licenses and consolidation targets."
                  badgeIcon={<RefreshCw size={11} />}
                  badgeText="In Progress"
                  badgeBg="#EFF6FF" badgeColor="#2563EB"
                />
                <PhaseItem
                  dotColor="#D1D5DB"
                  dim
                  title="Phase 3: Execution Strategy"
                  desc="Drafting negotiation playbooks and vendor communication plans based on AI Insights."
                  badgeIcon={<Clock size={11} />}
                  badgeText="Scheduled Nov 15"
                  badgeBg="#F3F4F6" badgeColor="#9CA3AF"
                  isLast={!planExpanded}
                />
                {planExpanded && (
                  <PhaseItem
                    dotColor="#D1D5DB"
                    dim
                    title="Phase 4: Partner Sign-Off"
                    desc="Final review with senior partner and client stakeholders before implementation begins."
                    badgeIcon={<Clock size={11} />}
                    badgeText="Scheduled Dec 1"
                    badgeBg="#F3F4F6" badgeColor="#9CA3AF"
                    isLast
                  />
                )}
              </div>
            </div>

            {/* Margin Impact Projection */}
            <div className={`card-glow ${styles.card}`}>
              <div className={styles.cardHeader}>
                <div>
                  <h2 className={styles.cardTitle}>Margin Impact Projection</h2>
                  <p className={styles.cardSub}>Projected vs Actual Realization</p>
                </div>
                <div className={styles.chartTabGroup}>
                  {['6 Months', 'Quarterly'].map(t => (
                    <button
                      key={t}
                      onClick={() => setActiveTab(t)}
                      className={`${styles.chartTab} ${activeTab === t ? styles.chartTabActive : ''}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <MarginChart tab={activeTab} />
            </div>

          </div>
        </div>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  )
}
