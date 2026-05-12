/**
 * AIInsightsPage.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Full AI Insights page for a given engagement. Presents three tabs:
 *                - Engagement Intelligence: revenue KPIs, trend charts, strategic
 *                  imperative / recommended actions cards, and a sourcing grid.
 *                - AI Recommendations: prioritised recommendation list with
 *                  confidence scores and an inline AI chat assistant.
 *                - Executive Slide: hero quote card + exportable insight cards.
 *
 * Interactivity:
 *   - Tab switching, AI chat send (Enter or button), insight card save / copy,
 *     toast notifications, and animated typing indicator.
 */

import { useState, useEffect, useRef } from 'react'
import {
  Search, TrendingUp, TrendingDown, Zap, CheckCircle2,
  Edit3, GitBranch, Quote, Send, Plus, ListChecks,
  LayoutTemplate, Eye, Scale, Lightbulb, ShieldCheck, ArrowRight,
  X, Database, Link, FileText, BarChart2, Save, RefreshCw,
} from 'lucide-react'
import styles from './AIInsightsPage.module.css'

/* ── Revenue chart SVG ── */
function RevenueChart({ actual, forecast }) {
  const W = 580, H = 230
  const pad = { t: 16, r: 16, b: 50, l: 56 }
  const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b
  const yMax = 55
  const xLabels = [
    { top: 'Jul', bot: null }, { top: 'Aug', bot: null }, { top: 'Sep', bot: null },
    { top: 'Oct', bot: '(Est)' }, { top: 'Nov', bot: '(Est)' }, { top: 'Dec', bot: '(Est)' },
  ]
  const yTicks = [0, 10, 20, 30, 40, 50]
  const px = i => pad.l + (i / 5) * cW
  const py = v => pad.t + cH - (v / yMax) * cH
  const curve = data => {
    const pts = data.map((v, i) => [px(i), py(v)])
    let d = `M${pts[0][0]},${pts[0][1]}`
    for (let i = 1; i < pts.length; i++) {
      const cx = (pts[i - 1][0] + pts[i][0]) / 2
      d += ` C${cx},${pts[i - 1][1]} ${cx},${pts[i][1]} ${pts[i][0]},${pts[i][1]}`
    }
    return { d, pts }
  }
  const { d: fLine, pts: fPts } = curve(forecast)
  const { d: aLine, pts: aPts } = curve(actual)
  const fillD = aPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ')
    + ' ' + [...fPts].reverse().map(p => `L${p[0]},${p[1]}`).join(' ') + ' Z'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
      {yTicks.map(v => <line key={v} x1={pad.l} y1={py(v)} x2={W - pad.r} y2={py(v)} stroke="#F3F4F6" strokeWidth="1" />)}
      <path d={fillD} fill="rgba(255,220,0,0.10)" />
      <path d={fLine} fill="none" stroke="#D1D5DB" strokeWidth="1.5" strokeDasharray="5 3" />
      <path d={aLine} fill="none" stroke="#1C1C2A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {yTicks.map(v => (
        <text key={v} x={pad.l - 9} y={py(v) + 4} textAnchor="end"
          style={{ fontSize: '11px', fill: '#9CA3AF', fontFamily: 'Inter, sans-serif' }}>${v}M</text>
      ))}
      {xLabels.map((lb, i) => (
        <g key={i}>
          <text x={px(i)} y={H - (lb.bot ? 26 : 10)} textAnchor="middle"
            style={{ fontSize: '11px', fill: '#9CA3AF', fontFamily: 'Inter, sans-serif' }}>{lb.top}</text>
          {lb.bot && <text x={px(i)} y={H - 10} textAnchor="middle"
            style={{ fontSize: '10px', fill: '#9CA3AF', fontFamily: 'Inter, sans-serif' }}>{lb.bot}</text>}
        </g>
      ))}
    </svg>
  )
}

/* ── Recommendation card ── */
function RecCard({ categories, confidence, title, desc, impactLabel, impactType, statusLabel, statusType, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`card-glow ${styles.recCard}`}
      style={{
        border: active ? '2px solid #FFE700' : '1px solid #E5E7EB',
        boxShadow: active ? '0 2px 12px rgba(255,231,0,0.15)' : '0 1px 2px rgba(0,0,0,0.04)',
      }}
    >
      <div className={styles.recCardHeader}>
        <div className={styles.recTags}>
          {categories.map(cat => (
            <span
              key={cat.label}
              className={`${styles.recTag} ${cat.color === 'green' ? styles.recTagGreen : styles.recTagGray}`}
            >
              {cat.label}
            </span>
          ))}
        </div>
        <div className={styles.recConfidence}>
          <span
            className={`${styles.recConfidenceDot} ${confidence >= 90 ? styles.recConfidenceDotYellow : styles.recConfidenceDotBlue}`}
          />
          <strong style={{ color: '#111827', fontWeight: 700 }}>{confidence}%</strong>
          <span style={{ color: '#9CA3AF' }}>Confidence</span>
        </div>
      </div>
      <p className={styles.recTitle}>{title}</p>
      <p className={styles.recDesc}>👉 {desc}</p>
      <div className={styles.recFooter}>
        <span className={styles.recImpact}>
          {impactType === 'positive' && <TrendingUp size={12} color="#16A34A" />}
          {impactType === 'negative' && <TrendingDown size={12} color="#DC2626" />}
          {impactType === 'neutral'  && <span style={{ color: '#9CA3AF', fontSize: '14px', lineHeight: 1 }}>—</span>}
          <span style={{ color: impactType === 'positive' ? '#16A34A' : impactType === 'negative' ? '#DC2626' : '#9CA3AF' }}>
            {impactLabel}
          </span>
        </span>
        <span className={styles.recStatus}>
          {statusType === 'instant' && <><Zap size={11} color="#CA8A04" fill="#CA8A04" /><span style={{ color: '#CA8A04' }}>{statusLabel}</span></>}
          {statusType === 'ready'   && <><CheckCircle2 size={11} color="#16A34A" /><span style={{ color: '#16A34A' }}>{statusLabel}</span></>}
        </span>
      </div>
    </button>
  )
}

/* ── Right panel action button ── */
function ActionBtn({ iconEl, iconBg, label, rightEl, highlighted, onClick, active }) {
  return (
    <div
      onClick={onClick}
      className={styles.actionBtn}
      style={{
        border: highlighted || active ? '1.5px solid #FFE700' : '1.5px solid #E5E7EB',
        backgroundColor: active ? '#FFFBEB' : '#fff',
      }}
    >
      <div className={styles.actionIconBox} style={iconBg ? { backgroundColor: iconBg } : undefined}>
        {iconEl}
      </div>
      <span className={styles.actionLabel}>{label}</span>
      <div className={styles.actionRight}>{rightEl}</div>
    </div>
  )
}

const CHEVRON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M6 4l4 4-4 4" stroke="#C4C9D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const DOWNLOAD = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 4v7M5 9l3 3 3-3" stroke="#C4C9D4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const RECS = [
  {
    categories: [{ label: 'Growth', color: 'green' }],
    confidence: 94, title: 'Scale EMEA License Renewals',
    desc: 'Prioritize expansion in EMEA while mitigating overexposure risk through...',
    impactLabel: '+$8.5M Client Impact', impactType: 'positive',
    statusLabel: 'Instantly generated', statusType: 'instant',
    subtitle: 'Enterprise Software • Q3 2023 Actuals',
    chartTitle: 'Revenue Impact Trajectory',
    chartSub: 'Comparing forecast baseline vs actual upsell realization',
    actual: [30, 35, 39, 44, 48, 51], forecast: [28, 32, 35, 38, 41, 43],
    observation: 'Enterprise software renewals outperformed Q3 forecast by 12.4%, driven primarily by accelerated cloud migration accelerators and targeted price realization efforts across the EMEA region.',
    interpretation: 'This indicates a successful but highly concentrated growth pattern within early-adopter legacy accounts. The 2.1% drop in effective discount rates suggests strengthening pricing power, though reliance on a narrow segment of premium tier conversions may mask underlying churn risks in the broader SMB portfolio.',
    businessImpact: 'Positive variance of $8.5M to Q3 EBITDA. However, there is a sustainability risk if market diversification is not addressed before Q1 2024, potentially exposing $14M in renewal revenue to competitive pricing pressure.',
    imperative: 'The current trajectory validates the premium cloud strategy but highlights a critical vulnerability in the mid-market segment. Without intervention, the $8.5M gain may be offset by elevated churn in non-premium tiers by Q2 2024.',
    actions: [
      'Deploy targeted retention campaigns for SMB accounts flagged with high churn probability.',
      'Recalibrate Q4 discounting guardrails to preserve margin gains from Q3.',
      'Accelerate EMEA mid-market coverage model before renewal cycle peaks.',
    ],
    model: [
      { label: 'Baseline Revenue', q3: '$42.1M', q4: '$44.8M', delta: '+6.4%' },
      { label: 'License Uplift', q3: '$8.5M', q4: '$11.2M', delta: '+31.8%' },
      { label: 'Gross Margin', q3: '68.4%', q4: '71.2%', delta: '+2.8pp' },
      { label: 'EBITDA', q3: '$14.2M', q4: '$17.8M', delta: '+25.4%' },
      { label: 'Churn Risk Exposure', q3: '$2.1M', q4: '$4.4M', delta: '⚠ High' },
    ],
    sources: [
      { icon: <Database size={13} color="#6B7280" />, label: 'Apex Capital Q3 Financial Report', type: 'Internal' },
      { icon: <FileText size={13} color="#6B7280" />, label: 'EMEA Licensing Contract Database', type: 'Engagement' },
      { icon: <Link size={13} color="#6B7280" />, label: 'Microsoft EA Renewal Terms 2023', type: 'External' },
    ],
  },
  {
    categories: [{ label: 'Cost', color: 'gray' }, { label: 'Risk', color: 'gray' }],
    confidence: 88, title: 'Mitigate Freight Variance',
    desc: 'Optimize APAC logistics routes immediately to prevent further margin...',
    impactLabel: '-$4.2M Client Impact', impactType: 'negative',
    statusLabel: 'Ready for partner review', statusType: 'ready',
    subtitle: 'Supply Chain • APAC Operations',
    chartTitle: 'Freight Cost Overrun Analysis',
    chartSub: 'Actual freight spend vs projected baseline across APAC corridors',
    actual: [26, 29, 33, 36, 38, 41], forecast: [24, 25, 26, 27, 28, 29],
    observation: 'APAC freight costs exceeded Q3 budget estimates by 18.3%, primarily driven by port congestion surcharges and fuel index adjustments across key Singapore–Sydney corridors.',
    interpretation: 'The overrun pattern reflects a systemic dependency on single-carrier agreements that leaves the client exposed to spot-rate volatility. Current contracts have insufficient rate-lock provisions for Q4, amplifying risk heading into peak shipping season.',
    businessImpact: 'Projected $4.2M negative impact to gross margin if routing and carrier strategy remains unchanged through Q4. Early renegotiation could recover up to $1.8M of that exposure within 60 days.',
    imperative: 'Immediate carrier diversification and route optimisation are critical to protecting Q4 margins. Delaying action beyond October will result in contractual lock-in at elevated spot rates through Q1 2024.',
    actions: [
      'Initiate dual-carrier tendering for top 5 APAC freight lanes by end of October.',
      'Negotiate fuel surcharge caps in pending Q4 contract extensions.',
      'Evaluate rail intermodal alternatives for non-time-sensitive inland shipments.',
    ],
    model: [
      { label: 'Freight Budget', q3: '$18.4M', q4: '$19.1M', delta: '+3.8%' },
      { label: 'Actual Spend', q3: '$21.8M', q4: '$24.3M est.', delta: '+11.5%' },
      { label: 'Variance', q3: '-$3.4M', q4: '-$5.2M', delta: '⚠ Rising' },
      { label: 'Gross Margin Impact', q3: '-1.8pp', q4: '-2.6pp', delta: 'Negative' },
      { label: 'Recovery Potential', q3: '$0.9M', q4: '$1.8M', delta: '+100%' },
    ],
    sources: [
      { icon: <Database size={13} color="#6B7280" />, label: 'APAC Logistics Cost Tracker Q3', type: 'Internal' },
      { icon: <FileText size={13} color="#6B7280" />, label: 'Carrier Contract Repository', type: 'Engagement' },
      { icon: <Link size={13} color="#6B7280" />, label: 'Freight Rate Index — Freightos Baltic', type: 'External' },
    ],
  },
  {
    categories: [{ label: 'Ops', color: 'gray' }],
    confidence: 91, title: 'Realign Marketing Spend',
    desc: 'Accelerate delayed Q3 campaigns to capture Q4 market share before...',
    impactLabel: 'Neutral Impact', impactType: 'neutral',
    statusLabel: 'Instantly generated', statusType: 'instant',
    subtitle: 'Marketing Operations • Q3–Q4 2023',
    chartTitle: 'Campaign ROI vs Spend Allocation',
    chartSub: 'Planned spend reallocation impact on projected pipeline generation',
    actual: [15, 18, 16, 19, 21, 20], forecast: [18, 20, 22, 24, 26, 28],
    observation: 'Q3 marketing spend lagged planned activation by 34%, with six digital campaigns delayed past their optimal launch windows due to content approval bottlenecks.',
    interpretation: 'The spend misalignment has resulted in a 22% shortfall in mid-funnel pipeline generation. While overall brand metrics remain stable, the missed activation windows during peak consideration periods will pressure Q4 conversion rates.',
    businessImpact: 'Neutral net impact for Q3, but delayed campaigns are projected to reduce Q4 pipeline by approximately $6.3M unless spend is redeployed into accelerated digital and event placements over the next 45 days.',
    imperative: 'Realigning the remaining $4.1M of undeployed Q3 budget into Q4 priority channels can recover the majority of lost pipeline momentum. Approval process reform is equally critical to prevent recurrence.',
    actions: [
      'Redeploy $4.1M of unspent Q3 marketing budget into Q4 digital and field events.',
      'Reform campaign approval workflow to reduce time-to-launch from 18 to 5 business days.',
      'Prioritise premium mid-market accounts in Q4 ABM targeting to maximise pipeline ROI.',
    ],
    model: [
      { label: 'Planned Spend', q3: '$12.2M', q4: '$14.0M', delta: '+14.8%' },
      { label: 'Actual Deployed', q3: '$8.1M', q4: '$12.2M est.', delta: '+50.6%' },
      { label: 'Pipeline Generated', q3: '$38.4M', q4: '$44.7M', delta: '+16.4%' },
      { label: 'Marketing ROI', q3: '4.7×', q4: '3.7×', delta: '-1.0×' },
      { label: 'Pipeline Gap', q3: '-$6.3M', q4: '-$2.1M', delta: 'Recovering' },
    ],
    sources: [
      { icon: <Database size={13} color="#6B7280" />, label: 'Marketing Performance Dashboard Q3', type: 'Internal' },
      { icon: <FileText size={13} color="#6B7280" />, label: 'Campaign Calendar & Activation Log', type: 'Engagement' },
      { icon: <Link size={13} color="#6B7280" />, label: 'Gartner B2B Demand Gen Benchmarks 2023', type: 'External' },
    ],
  },
]

const AI_RESPONSES = [
  'Based on the EMEA licensing data, extending the renewal window by 30 days could add an estimated $1.2M in upsell margin. I recommend prioritising Tier 1 accounts first.',
  "The freight variance analysis shows that switching to dual-carrier on the SIN–SYD corridor alone accounts for 42% of the recovery potential. That's the highest-leverage action.",
  "Redeploying the unspent Q3 budget into LinkedIn ABM campaigns has historically delivered 3.8× ROI in comparable engagements. I'd prioritise that channel first.",
]

export default function AIInsightsPage() {
  const [selected, setSelected] = useState(0)
  const [centerView, setCenterView] = useState('Executive Slide')
  const [activeAction, setActiveAction] = useState(null)
  const [refineText, setRefineText] = useState('')
  const [whatifScenario, setWhatifScenario] = useState('optimistic')
  const [slideCount, setSlideCount] = useState(0)
  const [toast, setToast] = useState(null)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const chatEndRef = useRef(null)

  const rec = RECS[selected]

  useEffect(() => {
    setActiveAction(null)
    setCenterView('Executive Slide')
    setRefineText(rec.desc)
  }, [selected])

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const showToast = msg => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const handleAddToSlide = () => {
    setSlideCount(c => c + 1)
    showToast(`"${rec.title}" added to Slide Storyline`)
  }

  const handleSendChat = () => {
    if (!chatInput.trim()) return
    const userMsg = chatInput.trim()
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }])
    setTimeout(() => {
      setChatMessages(prev => [...prev, { role: 'ai', text: AI_RESPONSES[selected] }])
    }, 800)
  }

  const handleActionClick = key => {
    setActiveAction(prev => prev === key ? null : key)
  }

  const whatifData = {
    optimistic: { revenue: '+$12.4M', margin: '+4.2pp', confidence: '87%', timeline: 'Q4 2023' },
    base:       { revenue: '+$8.5M',  margin: '+2.8pp', confidence: '94%', timeline: 'Q1 2024' },
    pessimistic:{ revenue: '+$3.1M',  margin: '+0.9pp', confidence: '72%', timeline: 'Q2 2024' },
  }

  return (
    <div className={styles.page}>

      {/* ── TOAST ── */}
      {toast && (
        <div className={styles.toast}>
          <CheckCircle2 size={15} color="#22C55E" />
          {toast}
        </div>
      )}

      {/* ── LEFT 358px ── */}
      <div className={styles.leftPanel}>
        <div className={styles.leftPanelHeader}>
          <div className={styles.leftPanelTitleRow}>
            <div className={styles.leftPanelTitleInner}>
              <ListChecks size={20} color="#9CA3AF" strokeWidth={1.5} style={{ flexShrink: 0, marginTop: '2px' }} />
              <h2 className={styles.leftPanelTitle}>Strategic<br />Recommendations</h2>
            </div>
            <div className={styles.recCountBadge}>
              <div className={styles.recCountValue}>12</div>
              <div className={styles.recCountLabel}>Active</div>
            </div>
          </div>
          <div className={styles.searchWrapper}>
            <Search size={14} color="#9CA3AF" className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search strategic recommendations..."
              className={styles.searchInput}
            />
          </div>
        </div>

        <div className={styles.leftPanelList}>
          {RECS.map((r, i) => (
            <div key={i} style={{ marginTop: i === 0 ? 0 : '16px' }}>
              <RecCard {...r} active={selected === i} onClick={() => setSelected(i)} />
            </div>
          ))}
        </div>
      </div>

      {/* ── CENTER flex:1 ── */}
      <div className={styles.centerCol}>

        {/* Rec detail header */}
        <div className={`card-glow ${styles.detailHeader}`}>
          <p className={styles.detailHeaderLabel}>Strategic Recommendation</p>
          <div className={styles.detailHeaderRow}>
            <div className={styles.detailHeaderLeft}>
              <div
                className={styles.detailImpactIcon}
                style={{
                  backgroundColor: rec.impactType === 'positive' ? '#DCFCE7' : rec.impactType === 'negative' ? '#FEF2F2' : '#F3F4F6',
                }}
              >
                {rec.impactType === 'positive' && <TrendingUp size={22} color="#16A34A" strokeWidth={2} />}
                {rec.impactType === 'negative' && <TrendingDown size={22} color="#DC2626" strokeWidth={2} />}
                {rec.impactType === 'neutral'  && <BarChart2 size={22} color="#6B7280" strokeWidth={2} />}
              </div>
              <div>
                <h2 className={styles.detailTitle}>{rec.title}</h2>
                <p className={styles.detailSub}>{rec.subtitle}</p>
              </div>
            </div>
            <div className={styles.viewToggle}>
              {['Executive Slide', 'Technical Model'].map(t => (
                <button
                  key={t}
                  onClick={() => setCenterView(t)}
                  className={styles.viewToggleBtn}
                  style={{
                    border: `1.5px solid ${centerView === t ? '#111827' : '#E5E7EB'}`,
                    backgroundColor: centerView === t ? '#111827' : '#fff',
                    color: centerView === t ? '#fff' : '#374151',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── EXECUTIVE SLIDE VIEW ── */}
        {centerView === 'Executive Slide' && <>

          {/* Hero quote card */}
          <div className={styles.heroCard}>
            <span className={styles.heroWatermark}>"</span>
            <span className={styles.heroBadge}>
              <CheckCircle2 size={12} color="#15803D" strokeWidth={2.5} />
              Ready for Partner Review
            </span>
            <h2 className={styles.heroH2}>
              Immediate opportunity to unlock{' '}
              <span className={styles.heroHighlight}>$8.5M</span>
              {' '}through targeted EMEA licensing realignment.
            </h2>
          </div>

          {/* Revenue chart card */}
          <div className={`card-glow ${styles.chartCard}`}>
            <div className={styles.chartHeader}>
              <div>
                <h3 className={styles.chartTitle}>{rec.chartTitle}</h3>
                <p className={styles.chartSub}>{rec.chartSub}</p>
              </div>
              <div className={styles.chartLegend}>
                <span className={styles.legendItem}>
                  <span className={styles.legendDotOutline} />Forecast
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.legendDotSolid} />Actual
                </span>
              </div>
            </div>
            <RevenueChart actual={rec.actual} forecast={rec.forecast} />
            <div className={styles.chartFooter}>
              <span className={styles.readyText}>
                <CheckCircle2 size={13} />Ready for partner review
              </span>
            </div>
          </div>

          {/* Engagement Intelligence */}
          <div className={`card-glow ${styles.engIntelCard}`}>
            <h3 className={styles.engIntelTitle}>
              <Zap size={13} color="#FFE700" fill="#FFE700" />
              Engagement Intelligence
            </h3>
            {[
              { Icon: Eye, bg: '#F3F4F6', iconColor: '#6B7280', title: 'Observation', text: rec.observation },
              { Icon: Scale, bg: '#F3F4F6', iconColor: '#6B7280', title: 'Interpretation', text: rec.interpretation },
              { Icon: TrendingUp, bg: '#DCFCE7', iconColor: '#16A34A', title: 'Business Impact', text: rec.businessImpact },
            ].map(({ Icon, bg, iconColor, title, text }, i, arr) => (
              <div key={title} className={styles.engIntelItem} style={{ marginBottom: i < arr.length - 1 ? '22px' : 0 }}>
                <div className={styles.engIntelIcon} style={{ backgroundColor: bg }}>
                  <Icon size={16} color={iconColor} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className={styles.engIntelHeading}>{title}</h4>
                  <p className={styles.engIntelText}>{text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Strategic Imperative + Recommended Actions */}
          <div className={styles.twoCardGrid}>
            <div className={styles.imperativeCard}>
              <div className={styles.imperativeTopBar} style={{ backgroundColor: '#E5E7EB' }} />
              <h3 className={styles.imperativeTitle}>
                <Lightbulb size={13} color="#FFE700" fill="#FFE700" />
                Strategic Imperative
              </h3>
              <p className={styles.imperativeText}>{rec.imperative}</p>
            </div>
            <div className={styles.imperativeCard}>
              <div className={styles.imperativeTopBar} style={{ backgroundColor: '#2E2E38' }} />
              <h3 className={styles.imperativeTitle}>
                <ShieldCheck size={13} color="#9CA3AF" strokeWidth={1.5} />
                Recommended Actions
              </h3>
              <div className={styles.actionsList}>
                {rec.actions.map((action, i) => (
                  <div key={i} className={styles.actionsItem}>
                    <ArrowRight size={13} color="#FFE700" style={{ flexShrink: 0, marginTop: '2px' }} strokeWidth={2.5} />
                    <p className={styles.actionsText}>{action}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>}

        {/* ── TECHNICAL MODEL VIEW ── */}
        {centerView === 'Technical Model' && (
          <div className={`card-glow ${styles.modelCard}`}>
            <h3 className={styles.modelTitle}>Financial Model</h3>
            <p className={styles.modelSub}>Detailed projections for {rec.title}</p>
            <table className={styles.modelTable}>
              <thead>
                <tr style={{ borderBottom: '2px solid #F3F4F6' }}>
                  {['Metric', 'Q3 Actual', 'Q4 Projected', 'Δ Change'].map(h => (
                    <th key={h} className={`${styles.modelTh} ${h === 'Metric' ? styles.modelThLeft : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rec.model.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #F9FAFB', backgroundColor: i % 2 === 0 ? '#fff' : '#FAFAFA' }}>
                    <td className={`${styles.modelTd} ${styles.modelTdLabel}`}>{row.label}</td>
                    <td className={`${styles.modelTd} ${styles.modelTdValue}`}>{row.q3}</td>
                    <td className={`${styles.modelTd} ${styles.modelTdValue}`}>{row.q4}</td>
                    <td className={styles.modelTd} style={{
                      fontWeight: 700, textAlign: 'right',
                      color: row.delta.startsWith('+') ? '#16A34A' : row.delta.startsWith('-') ? '#DC2626' : row.delta.includes('⚠') ? '#CA8A04' : '#374151'
                    }}>{row.delta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── REFINE PANEL ── */}
        {activeAction === 'refine' && (
          <div className={styles.refinePanel}>
            <div className={styles.refinePanelHeader}>
              <div className={styles.refinePanelTitleRow}>
                <Edit3 size={15} color="#374151" />
                <span className={styles.refinePanelTitle}>Refine Recommendation</span>
              </div>
              <button onClick={() => setActiveAction(null)} className={styles.closeBtn}>
                <X size={16} />
              </button>
            </div>
            <p className={styles.refineSub}>Edit the recommendation description. Changes will be reflected in generated slides.</p>
            <textarea
              value={refineText}
              onChange={e => setRefineText(e.target.value)}
              rows={4}
              className={styles.refineTextarea}
            />
            <div className={styles.refineActions}>
              <button onClick={() => setActiveAction(null)} className={styles.refineCancelBtn}>Cancel</button>
              <button
                onClick={() => { showToast('Recommendation refined and saved'); setActiveAction(null) }}
                className={styles.refineSaveBtn}
              >
                <Save size={13} />Save Changes
              </button>
            </div>
          </div>
        )}

        {/* ── WHAT-IF PANEL ── */}
        {activeAction === 'whatif' && (
          <div className={styles.whatifPanel}>
            <div className={styles.whatifHeader}>
              <div className={styles.whatifTitleRow}>
                <GitBranch size={15} color="#3B82F6" />
                <span className={styles.whatifTitle}>What-If Scenario Analysis</span>
              </div>
              <button onClick={() => setActiveAction(null)} className={styles.closeBtn}>
                <X size={16} />
              </button>
            </div>
            <div className={styles.scenarioTabs}>
              {['optimistic', 'base', 'pessimistic'].map(s => (
                <button
                  key={s}
                  onClick={() => setWhatifScenario(s)}
                  className={styles.scenarioTab}
                  style={{
                    border: `1.5px solid ${whatifScenario === s ? '#3B82F6' : '#E5E7EB'}`,
                    backgroundColor: whatifScenario === s ? '#EFF6FF' : '#fff',
                    color: whatifScenario === s ? '#1D4ED8' : '#374151',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className={styles.scenarioGrid}>
              {[
                { label: 'Revenue Impact', value: whatifData[whatifScenario].revenue, color: '#16A34A' },
                { label: 'Margin Improvement', value: whatifData[whatifScenario].margin, color: '#3B82F6' },
                { label: 'Confidence', value: whatifData[whatifScenario].confidence, color: '#CA8A04' },
                { label: 'Target Timeline', value: whatifData[whatifScenario].timeline, color: '#374151' },
              ].map(({ label, value, color }) => (
                <div key={label} className={styles.scenarioCard}>
                  <div className={styles.scenarioValue} style={{ color }}>{value}</div>
                  <div className={styles.scenarioLabel}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* ── RIGHT 318px ── */}
      <div className={styles.rightPanel}>
        <div className={styles.rightPanelHeader}>
          <span className={styles.rightPanelLabel}>Delivery Acceleration</span>
        </div>

        <div className={styles.actionList}>
          <ActionBtn
            iconEl={<Edit3 size={16} color="#374151" />}
            label="Refine Recommendation"
            rightEl={CHEVRON}
            active={activeAction === 'refine'}
            onClick={() => handleActionClick('refine')}
          />
          <ActionBtn
            iconEl={<LayoutTemplate size={16} color="#1C1C2A" />}
            iconBg="#FFE700"
            label={slideCount > 0 ? `Add to Slide Storyline (${slideCount})` : 'Add to Slide Storyline'}
            highlighted
            rightEl={<Plus size={15} color="#9CA3AF" />}
            onClick={handleAddToSlide}
          />
          <ActionBtn
            iconEl={<GitBranch size={16} color="#374151" />}
            label="Request What-if"
            rightEl={CHEVRON}
            active={activeAction === 'whatif'}
            onClick={() => handleActionClick('whatif')}
          />
          <ActionBtn
            iconEl={<Quote size={16} color="#374151" />}
            label="Cite Data Sources"
            rightEl={DOWNLOAD}
            active={activeAction === 'sources'}
            onClick={() => handleActionClick('sources')}
          />

          {activeAction === 'sources' && (
            <div className={styles.sourcesPanel}>
              <p className={styles.sourcesPanelLabel}>Data Sources</p>
              {rec.sources.map((s, i) => (
                <div key={i} className={styles.sourceItem}>
                  <div className={styles.sourceIconBox}>{s.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p className={styles.sourceLabel}>{s.label}</p>
                    <p className={styles.sourceType}>{s.type}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Consultant */}
        <div className={styles.aiConsultant}>
          <div className={styles.aiConsultantHeader}>
            <span className={styles.aiConsultantEmoji}>🌟</span>
            <span className={styles.aiConsultantTitle}>AI Consultant</span>
          </div>

          {chatMessages.length === 0 ? (
            <p className={styles.aiConsultantEmpty}>
              Ask a follow-up question about this strategic insight.
            </p>
          ) : (
            <div className={styles.chatMessages}>
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={styles.chatBubble}
                  style={{
                    backgroundColor: msg.role === 'user' ? '#111827' : '#F3F4F6',
                    color: msg.role === 'user' ? '#fff' : '#374151',
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  {msg.text}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          )}

          <div className={styles.chatInputWrapper}>
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendChat()}
              placeholder="e.g. 'Show margin impact'"
              className={styles.chatInput}
            />
            <button onClick={handleSendChat} className={styles.chatSendBtn}>
              <Send size={11} color="#1C1C2A" />
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}
