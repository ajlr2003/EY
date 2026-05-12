/**
 * EngagementMemoryPage.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Engagement Memory page. Surfaces institutional knowledge and
 *              reusable assets from past engagements. Contains:
 *                - KPI summary strip (engagements leveraged, hours saved, etc.)
 *                - Memory graph visualisation (static SVG network)
 *                - Past engagement cards with expandable insight lists
 *                - Reusable frameworks panel
 *                - Toast notifications on "Apply to Engagement" actions
 */

import { useState } from 'react'
import { Brain, Clock, BarChart2, Target, Layers, FileText, GitBranch, TrendingUp, AlertTriangle, Zap, CheckCircle2, X, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react'
import styles from './EngagementMemoryPage.module.css'

const METRICS = [
  { Icon: Layers,    value: '6 Similar',  label: 'Engagements Leveraged',    iconColor: '#3B82F6' },
  { Icon: Clock,     value: '12 Hours',   label: 'Saved via Reuse',           iconColor: '#9CA3AF' },
  { Icon: BarChart2, value: 'Proven',     label: 'Delivery Patterns Applied', iconColor: '#22C55E' },
  { Icon: Target,    value: '87%',        label: 'Similarity Match',          iconColor: '#EF4444' },
]

const ENGAGEMENTS = [
  {
    match: 87, quarter: 'Q3 2023',
    title: 'Ministry of Finance Transformation',
    tags: [
      { label: 'Public Sector',         bg: '#EEF2FF', color: '#4338CA' },
      { label: 'Finance Transformation', bg: '#F5F3FF', color: '#7C3AED' },
    ],
    desc: 'Reduced reporting cycle by 35% through process automation and standardization',
    insights: [
      { icon: '📉', title: 'Reporting Efficiency', body: 'Automated reporting cut manual effort from 5 days to 8 hours across 3 departments using EY accelerators.' },
      { icon: '✅', title: 'Adoption Rate',        body: 'Standardised templates adopted by 94% of the finance team within the first 30 days of rollout.' },
      { icon: '⚡', title: 'Delivery Speed',       body: 'EY delivery accelerators reduced the overall engagement timeline by 28%, exceeding the client SLA.' },
    ],
    reused: ['Executive Summary Template', 'Financial Model Structure', 'Reporting Automation Playbook'],
  },
  {
    match: 82, quarter: 'Q1 2024',
    title: 'Global Bank Digital Overhaul',
    tags: [
      { label: 'Financial Services',     bg: '#DCFCE7', color: '#16A34A' },
      { label: 'Digital Transformation', bg: '#FFEDD5', color: '#EA580C' },
    ],
    desc: 'Achieved 40% cost reduction through cloud migration and API modernization',
    insights: [
      { icon: '☁️', title: 'Cloud Migration',    body: 'Migrated 14 legacy systems to AWS in 16 weeks, achieving 40% infrastructure cost reduction.' },
      { icon: '🔗', title: 'API Modernisation',  body: 'Replaced 32 point-to-point integrations with an API gateway, cutting integration maintenance by 60%.' },
      { icon: '🔒', title: 'Compliance Outcome', body: 'Achieved DORA regulatory compliance 6 weeks ahead of the mandated deadline with zero audit findings.' },
    ],
    reused: ['Cloud Migration Framework', 'API Governance Checklist', 'Regulatory Compliance Tracker'],
  },
  {
    match: 79, quarter: 'Q4 2023',
    title: 'Insurance Group Risk Optimization',
    tags: [
      { label: 'Insurance',       bg: '#FFF1F2', color: '#E11D48' },
      { label: 'Risk Management', bg: '#FEF3C7', color: '#D97706' },
    ],
    desc: 'Enhanced risk modeling accuracy by 60% using advanced analytics',
    insights: [
      { icon: '📊', title: 'Model Accuracy',      body: 'Advanced ML risk models improved prediction accuracy by 60%, reducing claims reserve misalignment.' },
      { icon: '🛡️', title: 'Exposure Reduction',  body: 'Identified $23M in previously unquantified tail-risk exposure across 4 product lines.' },
      { icon: '🚀', title: 'Implementation Speed', body: 'Risk model deployment completed in 8 weeks using EY\'s pre-built insurance analytics accelerator.' },
    ],
    reused: ['Risk Modeling Framework', 'Actuarial Data Template', 'Insurance Analytics Accelerator'],
  },
]

const ASSETS = [
  {
    Icon: FileText, iconBg: '#2563EB', cardBg: '#EFF6FF', titleColor: '#1D4ED8',
    title: '8 Slides Reused', subtitle: 'Ready-to-use templates', dotColor: '#3B82F6',
    items: ['Executive Summary Template', 'Financial Model Structure', 'Implementation Roadmap'],
  },
  {
    Icon: GitBranch, iconBg: '#7C3AED', cardBg: '#F5F3FF', titleColor: '#6D28D9',
    title: 'Frameworks Applied', subtitle: 'Proven methodologies', dotColor: '#8B5CF6',
    items: ['Risk Framework', 'Cost Optimization Model', 'Change Management Process'],
  },
  {
    Icon: TrendingUp, iconBg: '#16A34A', cardBg: '#F0FDF4', titleColor: '#15803D',
    title: 'Benchmarks Used', subtitle: 'Industry standards', dotColor: '#22C55E',
    items: ['Industry Cost Ratios', 'Performance Metrics', 'Timeline Standards'],
  },
]

const BENCHMARKS = [
  {
    badge: '18%', badgeBg: '#FFE700', badgeColor: '#1C1C2A',
    title: 'Average Cost Reduction', subtitle: 'Across similar transformations',
    body: 'Range: 12–25% depending on scope and complexity',
    bodyColor: '#374151', bg: '#fff', border: '#E5E7EB',
    detail: 'Cost reduction is primarily driven by process automation (avg. 8%), vendor consolidation (avg. 6%), and workforce productivity gains (avg. 4%). Engagements with strong executive sponsorship consistently land in the 20–25% range.',
  },
  {
    badge: '6-8w', badgeBg: '#2563EB', badgeColor: '#fff',
    title: 'Typical Delivery Time', subtitle: 'End-to-end implementation',
    body: 'Includes planning, execution, and knowledge transfer phases',
    bodyColor: '#2563EB', bg: '#fff', border: '#E5E7EB',
    detail: 'Delivery timelines vary by complexity tier: Tier 1 (simple process changes) average 3–4 weeks; Tier 2 (system integrations) 6–8 weeks; Tier 3 (full transformation) 12–16 weeks. EY accelerators reduce each tier by an average of 30%.',
  },
  {
    badge: null, alertIcon: true,
    title: 'Common Risks Identified', subtitle: 'Proactive mitigation strategies',
    body: null, bodyColor: null, bg: '#FFF5F5', border: '#FEE2E2',
    detail: 'Top risks across similar engagements: (1) Stakeholder misalignment — mitigated via structured RACI and weekly steering; (2) Data quality issues — addressed with pre-ingestion profiling; (3) Scope creep — controlled through change-request governance gates.',
  },
]

/* ── Insight Modal ── */
function InsightModal({ eng, onClose, onApply }) {
  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.modalHeaderRow}>
            <div>
              <div className={styles.modalBadgeRow}>
                <span className={styles.modalMatchBadge}>{eng.match}% Match</span>
                <span className={styles.modalQuarter}>{eng.quarter}</span>
              </div>
              <h2 className={styles.modalTitle}>{eng.title}</h2>
              <div className={styles.modalTags}>
                {eng.tags.map(t => (
                  <span key={t.label} className={styles.modalTag} style={{ backgroundColor: t.bg, color: t.color }}>{t.label}</span>
                ))}
              </div>
            </div>
            <button onClick={onClose} className={styles.modalCloseBtn}>
              <X size={20} />
            </button>
          </div>
        </div>

        <div className={styles.modalBody}>
          <p className={styles.modalSectionLabel}>Key Insights</p>
          <div className={styles.insightsList}>
            {eng.insights.map((ins, i) => (
              <div key={i} className={styles.insightItem}>
                <span className={styles.insightEmoji}>{ins.icon}</span>
                <div>
                  <p className={styles.insightTitle}>{ins.title}</p>
                  <p className={styles.insightBody}>{ins.body}</p>
                </div>
              </div>
            ))}
          </div>

          <p className={styles.modalSectionLabel}>Reusable Assets from This Engagement</p>
          <div className={styles.reusableList}>
            {eng.reused.map((item, i) => (
              <div key={i} className={styles.reusableItem}>
                <ArrowRight size={13} color="#FFE700" strokeWidth={2.5} />
                <span className={styles.reusableText}>{item}</span>
              </div>
            ))}
          </div>

          <button onClick={onApply} className={styles.applyBtn}>
            <Zap size={14} color="#1C1C2A" />
            Apply Insights to Current Engagement
          </button>
        </div>
      </div>
    </div>
  )
}

function EngagementCard({ match, quarter, title, tags, desc, onViewInsights }) {
  return (
    <div className={`card-glow ${styles.engCard}`}>
      <div className={styles.engCardTop}>
        <span className={styles.matchBadge}>{match}% Match</span>
        <span className={styles.engQuarter}>{quarter}</span>
      </div>
      <p className={styles.engTitle}>{title}</p>
      <div className={styles.engTags}>
        {tags.map(t => (
          <span key={t.label} className={styles.engTag} style={{ backgroundColor: t.bg, color: t.color }}>{t.label}</span>
        ))}
      </div>
      <p className={styles.engDesc}>{desc}</p>
      <button onClick={onViewInsights} className={styles.viewInsightsBtn}>View Insights</button>
    </div>
  )
}

function AssetCard({ Icon, iconBg, cardBg, titleColor, title, subtitle, dotColor, items, appliedItems, onItemClick }) {
  return (
    <div className={styles.assetCard} style={{ backgroundColor: cardBg }}>
      <div className={styles.assetHeader}>
        <div className={styles.assetIconBox} style={{ backgroundColor: iconBg }}>
          <Icon size={17} color="#fff" strokeWidth={1.8} />
        </div>
        <div>
          <p className={styles.assetTitle} style={{ color: titleColor }}>{title}</p>
          <p className={styles.assetSubtitle} style={{ color: titleColor }}>{subtitle}</p>
        </div>
      </div>
      <div className={styles.assetList}>
        {items.map(item => {
          const applied = appliedItems.has(item)
          return (
            <div
              key={item}
              onClick={() => onItemClick(item)}
              className={`${styles.assetItem} ${applied ? styles.assetItemApplied : ''}`}
            >
              {applied
                ? <CheckCircle2 size={13} color="#16A34A" strokeWidth={2} style={{ flexShrink: 0 }} />
                : <span className={styles.assetDot} style={{ backgroundColor: dotColor }} />
              }
              <span className={`${styles.assetItemText} ${applied ? styles.assetItemTextApplied : ''}`}>{item}</span>
              {applied && <span className={styles.assetAppliedLabel}>Applied</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function BenchmarkCard({ badge, badgeBg, badgeColor, alertIcon, title, subtitle, body, bodyColor, bg, border, detail }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div
      className={styles.benchCard}
      style={{ backgroundColor: bg, border: `1px solid ${border}` }}
      onClick={() => setExpanded(e => !e)}
    >
      <div className={styles.benchHeader}>
        {badge && (
          <div className={styles.benchBadgeBox} style={{ backgroundColor: badgeBg }}>
            <span className={styles.benchBadgeText} style={{ color: badgeColor }}>{badge}</span>
          </div>
        )}
        {alertIcon && (
          <div className={styles.benchBadgeBox} style={{ backgroundColor: '#FEE2E2' }}>
            <AlertTriangle size={22} color="#EF4444" strokeWidth={2} />
          </div>
        )}
        <div className={styles.benchContent}>
          <div className={styles.benchTitleRow}>
            <div>
              <p className={styles.benchTitle}>{title}</p>
              <p className={styles.benchSub} style={{ color: bodyColor === '#2563EB' ? '#2563EB' : '#9CA3AF' }}>{subtitle}</p>
            </div>
            <div className={styles.benchChevron}>
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </div>
        </div>
      </div>
      {body && (
        <p className={styles.benchBody} style={{ color: bodyColor }}>{body}</p>
      )}
      {expanded && detail && (
        <div className={styles.benchDetail} style={{ borderTop: `1px solid ${border}` }}>
          <p style={{ fontSize: '13px', color: '#374151', margin: 0, lineHeight: 1.7 }}>{detail}</p>
        </div>
      )}
    </div>
  )
}

export default function EngagementMemoryPage() {
  const [modalIdx, setModalIdx]     = useState(null)
  const [appliedItems, setApplied]  = useState(new Set())
  const [toast, setToast]           = useState(null)

  const showToast = msg => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const handleItemClick = item => {
    if (appliedItems.has(item)) return
    setApplied(prev => new Set([...prev, item]))
    showToast(`"${item}" applied to current engagement`)
  }

  const handleApplyInsights = () => {
    const eng = ENGAGEMENTS[modalIdx]
    eng.reused.forEach(item => setApplied(prev => new Set([...prev, item])))
    showToast(`All insights from "${eng.title}" applied`)
    setModalIdx(null)
  }

  return (
    <div className={styles.page}>

      {toast && (
        <div className={styles.toast}>
          <CheckCircle2 size={15} color="#22C55E" />
          {toast}
        </div>
      )}

      {modalIdx !== null && (
        <InsightModal
          eng={ENGAGEMENTS[modalIdx]}
          onClose={() => setModalIdx(null)}
          onApply={handleApplyInsights}
        />
      )}

      <div className={styles.inner}>

        {/* ── Hero card ── */}
        <div className={`card-glow ${styles.heroCard}`}>
          <div className={styles.heroTop}>
            <div className={styles.heroLeft}>
              <div className={styles.heroTitleRow}>
                <div className={styles.heroIconBox}>
                  <Brain size={26} color="#1C1C2A" strokeWidth={1.5} />
                </div>
                <div>
                  <h1 className={styles.heroTitle}>Leverage Past EY Engagements</h1>
                  <p className={styles.heroDesc}>
                    Automatically identifies similar projects, reusable assets, and proven strategies
                  </p>
                </div>
              </div>
            </div>
            <div className={styles.heroRight}>
              <div className={styles.institutionalBadge}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                  <ellipse cx="12" cy="5" rx="9" ry="3" stroke="#1D4ED8" strokeWidth="2.5"/>
                  <path d="M3 5v5c0 1.657 4.03 3 9 3s9-1.343 9-3V5" stroke="#1D4ED8" strokeWidth="2.5"/>
                  <path d="M3 10v5c0 1.657 4.03 3 9 3s9-1.343 9-3v-5" stroke="#1D4ED8" strokeWidth="2.5"/>
                </svg>
                <span className={styles.institutionalText}>Institutional Intelligence Active</span>
              </div>
              <p className={styles.heroCount}>47 Engagements Analyzed</p>
              <p className={styles.heroCountSub}>Across 12 industries and 8 service lines</p>
            </div>
          </div>

          {/* Metrics strip */}
          <div className={styles.metricsStrip}>
            <p className={styles.metricsStripLabel}>Institutional Intelligence Impact</p>
            <div className={styles.metricsGrid}>
              {METRICS.map(({ Icon, value, label, iconColor }) => (
                <div key={label} className={styles.metricItem}>
                  <div className={styles.metricIconBox}>
                    <Icon size={18} color={iconColor} strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className={styles.metricValue}>{value}</p>
                    <p className={styles.metricLabel}>{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Similar Engagements ── */}
        <div className={`card-glow ${styles.sectionCard}`}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Similar Engagements Identified</h2>
            <span className={styles.sectionCount}>5 matches found</span>
          </div>
          <p className={styles.sectionSub}>Projects with proven success patterns matching your current engagement</p>
          <div className={styles.threeColGrid}>
            {ENGAGEMENTS.map((e, i) => (
              <EngagementCard key={e.title} {...e} onViewInsights={() => setModalIdx(i)} />
            ))}
          </div>
        </div>

        {/* ── Reusable Consulting Assets ── */}
        <div className={`card-glow ${styles.sectionCard}`}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Reusable Consulting Assets Identified</h2>
            <span className={styles.sectionCount}>23 assets available</span>
          </div>
          <p className={styles.sectionSub}>Proven frameworks, templates, and models ready for immediate application</p>
          <div className={styles.threeColGrid}>
            {ASSETS.map(a => (
              <AssetCard key={a.title} {...a} appliedItems={appliedItems} onItemClick={handleItemClick} />
            ))}
          </div>
        </div>

        {/* ── Benchmark Insights ── */}
        <div className={`card-glow ${styles.sectionCard} ${styles.sectionCardLast}`}>
          <h2 className={styles.sectionTitle}>Benchmark Insights from Similar Engagements</h2>
          <p className={styles.sectionSub}>Data-driven expectations based on comparable projects</p>
          <div className={styles.threeColGrid}>
            {BENCHMARKS.map(b => <BenchmarkCard key={b.title} {...b} />)}
          </div>
        </div>

      </div>
    </div>
  )
}
