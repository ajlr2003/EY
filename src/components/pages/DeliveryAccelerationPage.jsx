/**
 * DeliveryAccelerationPage.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: AI Processing / Delivery Acceleration page. Visualises the live
 *              pipeline as a horizontal step-chain. The active step has an animated
 *              countdown timer that decrements every second; when it reaches zero
 *              the step transitions to "done" and the progress bar fills completely.
 *
 * Key state:
 *   seconds  — countdown value for the active pipeline step (starts at 134s)
 *
 * Side effects:
 *   useEffect interval — decrements `seconds` every 1 000 ms; cleared on unmount
 *   or when countdown reaches zero.
 */

import { Fragment, useState, useEffect } from 'react'
import { Zap } from 'lucide-react'
import styles from './DeliveryAccelerationPage.module.css'

const STEPS = [
  { label: 'DATA INGEST',              status: 'done'    },
  { label: 'CLEANSE',                  status: 'done'    },
  { label: 'NORMALIZE',                status: 'active'  },
  { label: 'STRATEGIC\nMODEL',         status: 'pending' },
  { label: 'INSIGHT\nMINING',          status: 'pending' },
  { label: 'RECOMMENDATION\nDRAFT',    status: 'pending' },
  { label: 'SLIDE\nOUTLINE',           status: 'pending' },
]

function DoneCircle() {
  return (
    <div style={{
      width: 26, height: 26, borderRadius: '50%', backgroundColor: '#22C55E',
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <svg width="13" height="10" viewBox="0 0 13 10" fill="none">
        <path d="M1.5 5L4.5 8.5L11.5 1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  )
}

function ActiveCircle() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="13" cy="13" r="11" stroke="rgba(255,255,255,0.12)" strokeWidth="2"/>
      <path d="M13 2 A11 11 0 1 1 2 13" stroke="#FFE700" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  )
}

function PendingCircle() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="13" cy="13" r="11" stroke="rgba(255,255,255,0.18)" strokeWidth="2"/>
    </svg>
  )
}

function Sparkline() {
  const data = [55, 62, 48, 70, 65, 78, 72, 84, 68, 75, 60, 68, 72, 78, 74, 80, 76]
  const W = 300, H = 92
  const yMin = 40, yMax = 92
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * W,
    y: H - ((v - yMin) / (yMax - yMin)) * H * 0.78 - H * 0.06,
  }))
  let line = `M${pts[0].x},${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const cx = (pts[i - 1].x + pts[i].x) / 2
    line += ` C${cx},${pts[i - 1].y} ${cx},${pts[i].y} ${pts[i].x},${pts[i].y}`
  }
  const fill = `${line} L${W},${H} L0,${H} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '92px', display: 'block' }}>
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE600" stopOpacity="0.45"/>
          <stop offset="100%" stopColor="#FFE600" stopOpacity="0.02"/>
        </linearGradient>
      </defs>
      <path d={fill} fill="url(#sg)"/>
      <path d={line} fill="none" stroke="#FFE600" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function GreenCheckBadge() {
  return (
    <div className={styles.checkBadge}>
      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
        <path d="M1 4L3.5 6.5L9 1" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  )
}

function ScorecardItem({ title, desc }) {
  return (
    <div className={styles.scorecardItem}>
      <GreenCheckBadge />
      <div>
        <p className={styles.scorecardItemTitle}>{title}</p>
        <p className={styles.scorecardItemDesc}>{desc}</p>
        <span className={styles.readyBadge}>
          <span className={styles.readyDot} />
          Ready for Partner Review
        </span>
      </div>
    </div>
  )
}

export default function DeliveryAccelerationPage() {
  const [seconds, setSeconds] = useState(134)

  useEffect(() => {
    if (seconds <= 0) return
    const id = setInterval(() => setSeconds(s => s - 1), 1000)
    return () => clearInterval(id)
  }, [seconds])

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')
  const progress = Math.round(((134 - seconds) / 134) * 100)

  return (
    <div className={styles.page}>
      <div className={styles.inner}>

        {/* ── Hero dark card ── */}
        <div className={styles.heroCard}>
          <div className={styles.heroTopRow}>
            <div className={styles.activeBadge}>
              <Zap size={12} color="#FFE700" fill="#FFE700" />
              <span className={styles.activeBadgeText}>Active Delivery</span>
            </div>
            <div className={styles.timerBlock}>
              <p className={styles.timerLabel}>Estimated Time Remaining</p>
              <p className={styles.timerValue} style={{ color: seconds > 0 ? '#FFE700' : '#4ADE80' }}>
                {seconds > 0 ? `${mins}:${secs}` : 'DONE'}
              </p>
            </div>
          </div>

          <h1 className={styles.heroTitle}>Delivery Acceleration Engine</h1>

          <p className={styles.heroSubtitle}>
            <span className={styles.subtitleDot} />
            Generating Strategic Recommendations from Q3_Financial_Data_Master.csv &amp; 2 other sources
          </p>

          {/* Step indicators */}
          <div className={styles.stepChain}>
            {STEPS.map((step, i) => (
              <Fragment key={step.label}>
                <div className={styles.stepWrapper}>
                  {step.status === 'done' ? <DoneCircle /> : step.status === 'active' ? <ActiveCircle /> : <PendingCircle />}
                  <span
                    className={styles.stepLabel}
                    style={{ color: step.status === 'done' ? '#4ADE80' : step.status === 'active' ? '#FFE700' : 'rgba(255,255,255,0.28)' }}
                  >
                    {step.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={styles.stepConnector}
                    style={{ backgroundColor: i < 2 ? '#22C55E' : 'rgba(255,255,255,0.1)' }}
                  />
                )}
              </Fragment>
            ))}
          </div>

          {/* Progress bar */}
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${progress}%`, backgroundColor: seconds > 0 ? '#FFE700' : '#4ADE80' }}
            />
          </div>
        </div>

        {/* ── Two-column body ── */}
        <div className={styles.body}>

          {/* LEFT: Active Workstream Progress */}
          <div className={styles.leftCol}>
            <div className={styles.colHeader}>
              <h2 className={styles.colTitle}>Active Workstream Progress</h2>
              <span className={styles.autoSyncBadge}>Auto-Synced with Engagement Data</span>
            </div>

            <div className={`card-glow ${styles.workstreamCard}`}>
              <div className={styles.workstreamCardHeader}>
                <div>
                  <h3 className={styles.workstreamTitle}>Strategic Alignment &amp; Normalization</h3>
                  <p className={styles.workstreamSub}>Aligning schemas to EY Financial Standards</p>
                </div>
                <span className={styles.progressBadge}>☀ 68% Complete</span>
              </div>

              <div className={styles.subPanels}>
                {/* Scorecard panel */}
                <div className={styles.scorecardPanel}>
                  <div className={styles.scorecardHeader}>
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <rect x="0.5" y="0.5" width="5" height="5" rx="1" stroke="#9CA3AF" strokeWidth="1.2"/>
                      <rect x="7.5" y="0.5" width="5" height="5" rx="1" stroke="#9CA3AF" strokeWidth="1.2"/>
                      <rect x="0.5" y="7.5" width="5" height="5" rx="1" stroke="#9CA3AF" strokeWidth="1.2"/>
                      <rect x="7.5" y="7.5" width="5" height="5" rx="1" stroke="#9CA3AF" strokeWidth="1.2"/>
                    </svg>
                    <span className={styles.scorecardHeaderText}>Strategic Alignment Scorecard</span>
                  </div>
                  <div className={styles.scorecardList}>
                    <ScorecardItem
                      title="Currency Standardization"
                      desc="Converting all localized currency formats (EUR, GBP) to USD base using historical Q3 rates."
                    />
                    <ScorecardItem
                      title="Date Parsing"
                      desc="Resolved 1,402 mixed date formats into ISO 8601 standard."
                    />
                  </div>
                </div>

                {/* Terminal panel */}
                <div className={styles.terminal}>
                  <div className={styles.terminalHeader}>
                    <span className={styles.terminalPrompt}>{'>'}_</span>
                    <span className={styles.terminalLabel}>Engagement Telemetry</span>
                  </div>
                  <div className={styles.terminalBody}>
                    <p className={styles.termSuccess}>&gt; [SUCCESS] Schema map applied: revenue_model_v4.json</p>
                    <p className={styles.termMuted}>&gt; Executing transform: type_cast(df['Amount'], 'float64')</p>
                    <p className={styles.termWarn}>&gt; [WARN] 45 NaN values detected in 'Region' column. Applying median imputation strategy.</p>
                    <p className={styles.termMuted}>&gt; Executing transform: regex_replace(df['Vendor'], r'[^\w\s]', '')</p>
                    <p className={`${styles.termMuted}`} style={{ margin: 0 }}>&gt; Building graph relations for entity...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Delivery Telemetry */}
          <div className={styles.rightCol}>
            <div className={styles.telemetryHeader}>
              <h2 className={styles.colTitle}>Delivery Telemetry</h2>
              <span className={styles.healthBadge}>
                <span className={styles.healthDot} />
                Healthy
              </span>
            </div>

            {/* Processing Capacity card */}
            <div className={`card-glow ${styles.telemetryCard}`}>
              <p className={styles.sectionLabel}>Processing Capacity</p>
              <div className={styles.sparklineWrapper}>
                <Sparkline />
              </div>
              <div className={styles.cpuGrid}>
                {[{ label: 'CPU', value: '84%' }, { label: 'RAM', value: '12.4GB' }, { label: 'I/O', value: '450MB/s' }].map(({ label, value }) => (
                  <div key={label} className={styles.cpuItem}>
                    <p className={styles.cpuLabel}>{label}</p>
                    <p className={styles.cpuValue}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Engagement Feed card */}
            <div className={`card-glow ${styles.telemetryCard}`}>
              <p className={styles.feedLabel}>Engagement Feed</p>
              {[
                { dot: '#22C55E', title: 'Schema mapping applied to revenue model.', time: '2m ago' },
                { dot: '#FFE700', title: 'NaN imputation applied to Region column.', time: '4m ago' },
                { dot: '#60A5FA', title: 'Date normalization complete — 1,402 rows updated.', time: '7m ago' },
              ].map((item, i, arr) => (
                <div key={i} className={styles.feedItem} style={{ marginBottom: i < arr.length - 1 ? '14px' : 0 }}>
                  <span className={styles.feedDot} style={{ backgroundColor: item.dot }} />
                  <div>
                    <p className={styles.feedItemTitle}>{item.title}</p>
                    <p className={styles.feedItemTime}>{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
