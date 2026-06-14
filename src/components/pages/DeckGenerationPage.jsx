import { useState, useMemo } from 'react'
import { CheckCircle2, Clock, BarChart2, TrendingUp, Archive, Wand2, Award, X, Download, RefreshCw, Eye, Loader2 } from 'lucide-react'
import styles from './DeckGenerationPage.module.css'
import * as api from '../../services/api'
import useLatestAnalysis from '../../hooks/useLatestAnalysis'

/* ── Slide thumbnail previews ── */
function Thumb({ type, large = false }) {
  const h = large ? 1.8 : 1
  const bar = (w, ht = 8, color = '#E5E7EB', radius = 4, mt = 0) => (
    <div style={{ width: w, height: ht * h, backgroundColor: color, borderRadius: radius, marginTop: mt * h, flexShrink: 0 }} />
  )

  if (type === 'executive') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 * h }}>
      {bar('78%')} {bar('52%')}
      <div style={{ height: 52 * h, backgroundColor: '#FFFBEB', border: '1px solid #FEF3C7', borderRadius: 6, marginTop: 2 * h }} />
      {bar('90%', 8, '#E5E7EB', 4, 2)}
    </div>
  )
  if (type === 'financial') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 * h }}>
      <div style={{ display: 'flex', gap: 8 * h }}>
        <div style={{ flex: 1, height: 52 * h, backgroundColor: '#DCFCE7', borderRadius: 6 }} />
        <div style={{ flex: 1, height: 52 * h, backgroundColor: '#FEE2E2', borderRadius: 6 }} />
      </div>
      {bar('100%')}
    </div>
  )
  if (type === 'risks') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 * h }}>
      {[['#FCA5A5', '#F87171'], ['#FCD34D', '#FBBF24'], ['#86EFAC', '#22C55E']].map(([, dot], i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 * h }}>
          <div style={{ width: 8 * h, height: 8 * h, borderRadius: '50%', backgroundColor: dot, flexShrink: 0 }} />
          {bar('88%', 8)}
        </div>
      ))}
      <div style={{ height: 32 * h, backgroundColor: '#F3F4F6', borderRadius: 6, marginTop: 2 * h }} />
    </div>
  )
  if (type === 'market') return (
    <div>
      <div style={{ height: 72 * h, backgroundColor: '#DBEAFE', border: '1px solid #BFDBFE', borderRadius: 8 }} />
      {bar('60%', 8, '#E5E7EB', 4, 8)}
    </div>
  )
  if (type === 'emea') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 * h }}>
      <div style={{ display: 'flex', gap: 6 * h, alignItems: 'flex-end', height: 60 * h }}>
        <div style={{ flex: 1, height: 32 * h, backgroundColor: '#4ADE80', borderRadius: '4px 4px 0 0' }} />
        <div style={{ flex: 1, height: 48 * h, backgroundColor: '#22C55E', borderRadius: '4px 4px 0 0' }} />
        <div style={{ flex: 1, height: 60 * h, backgroundColor: '#16A34A', borderRadius: '4px 4px 0 0' }} />
      </div>
      <div style={{ height: 8 * h, backgroundColor: '#FEF9C3', borderRadius: 4 }} />
    </div>
  )
  if (type === 'cost') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 * h }}>
      <div style={{ display: 'flex', gap: 8 * h }}>
        <div style={{ width: '55%', height: 48 * h, backgroundColor: '#FEE2E2', borderRadius: 6 }} />
        <div style={{ flex: 1, height: 48 * h, backgroundColor: '#DCFCE7', borderRadius: 6 }} />
      </div>
      {bar('70%')}
    </div>
  )
  if (type === 'loading') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 * h, opacity: 0.45 }}>
      {bar('88%', 10)} {bar('64%', 10)} {bar('76%', 10)} {bar('50%', 10)}
    </div>
  )
  if (type === 'loading2') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 * h, opacity: 0.45 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {[1,2,3,4,5].map(i => <div key={i} style={{ flex: 1, height: 12 * h, backgroundColor: '#D1D5DB', borderRadius: 3 }} />)}
      </div>
      {bar('80%', 10, '#D1D5DB')} {bar('55%', 10, '#D1D5DB')}
    </div>
  )
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 * h, opacity: 0.3 }}>
      {bar('70%', 10)} {bar('40%', 10)}
    </div>
  )
}

const STATUS_META = {
  complete:   { label: 'COMPLETE',      color: '#16A34A', icon: <CheckCircle2 size={11} strokeWidth={2} /> },
  generating: { label: 'GENERATING...', color: '#9CA3AF', icon: null },
  pending:    { label: 'PENDING...',     color: '#C4C9D4', icon: null },
}

const SLIDE_DETAILS = {
  1:  { bg: '#FFFBEB', notes: 'Covers overall strategic findings, key recommendations, and engagement objectives for board-level review.' },
  2:  { bg: '#F0FDF4', notes: 'Revenue trend analysis, margin breakdown, and quarterly variance with forecast comparison charts.' },
  3:  { bg: '#FFF1F2', notes: 'Risk register, mitigation strategies, and recommended actions ranked by impact and urgency.' },
  4:  { bg: '#EFF6FF', notes: 'Competitive landscape, market sizing, and positioning trends across target segments.' },
  5:  { bg: '#F0FDF4', notes: 'EMEA regional performance data, growth opportunities, and KPI tracking by country.' },
  6:  { bg: '#FFF1F2', notes: 'Efficiency improvement roadmap, savings targets, and vendor consolidation recommendations.' },
  7:  { bg: '#F5F3FF', notes: 'Technology modernisation roadmap and digital transformation milestones.' },
  8:  { bg: '#EFF6FF', notes: 'Phased delivery timeline with resource allocation and dependency mapping.' },
  9:  { bg: '#FFFBEB', notes: 'Capital requirements, ROI projections, and funding allocation by initiative.' },
  10: { bg: '#FFF1F2', notes: 'Risk control framework, assessment matrix, and governance recommendations.' },
  11: { bg: '#F0FDF4', notes: 'Vendor rationalisation strategy and preferred supplier roadmap.' },
  12: { bg: '#F5F3FF', notes: 'Prioritised action items, owners, and 30/60/90-day milestones.' },
}

const BASE_SLIDES = [
  { num: 1,  title: 'Executive Summary',             desc: 'Strategic overview & key findings',         type: 'executive' },
  { num: 2,  title: 'Financial Overview',             desc: 'Revenue trends & margin analysis',          type: 'financial' },
  { num: 3,  title: 'Key Risks & Recommendations',   desc: 'Strategic imperatives & mitigation',        type: 'risks'     },
  { num: 4,  title: 'Market Analysis',               desc: 'Competitive positioning & trends',          type: 'market'    },
  { num: 5,  title: 'EMEA Performance',              desc: 'Regional growth & opportunities',           type: 'emea'      },
  { num: 6,  title: 'Cost Optimization',             desc: 'Efficiency improvements & savings',         type: 'cost'      },
  { num: 7,  title: 'Technology Roadmap',            desc: 'Digital transformation plan',               type: 'market'    },
  { num: 8,  title: 'Implementation Timeline',       desc: 'Phased delivery approach',                  type: 'financial' },
  { num: 9,  title: 'Investment Requirements',       desc: 'Capital allocation & ROI',                  type: 'executive' },
  { num: 10, title: 'Risk Mitigation Framework',     desc: 'Risk assessment & controls',                type: 'risks'     },
  { num: 11, title: 'Vendor Consolidation Strategy', desc: 'Sourcing optimisation & roadmap',           type: 'emea'      },
  { num: 12, title: 'Next Steps & Action Plan',      desc: 'Immediate priorities & ownership',          type: 'cost'      },
]

const METRICS = [
  { Icon: Clock,      value: '12s',       label: 'Auto-generated',    iconColor: '#9CA3AF' },
  { Icon: BarChart2,  value: '12 Slides', label: 'Client-ready',      iconColor: '#22C55E' },
  { Icon: TrendingUp, value: '98%',       label: 'Engagement success', iconColor: '#F472B6' },
  { Icon: Archive,    value: '12',        label: 'Prior projects',     iconColor: '#9CA3AF' },
]

function SlideCard({ num, title, desc, status, type, onClick }) {
  const meta   = STATUS_META[status]
  const dimmed = status !== 'complete'
  return (
    <div
      onClick={onClick}
      className={`card-glow ${styles.slideCard}`}
      style={{ cursor: status === 'complete' ? 'pointer' : 'default' }}
      onMouseEnter={e => { if (status === 'complete') { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.10)'; e.currentTarget.style.transform = 'translateY(-2px)' }}}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = '' }}
    >
      <div className={styles.slideCardTop}>
        <div className={`${styles.slideNumBox} ${dimmed ? styles.slideNumBoxDimmed : styles.slideNumBoxActive}`}>
          <span className={`${styles.slideNum} ${dimmed ? styles.slideNumDimmed : styles.slideNumActive}`}>{num}</span>
        </div>
        <span className={styles.slideStatusBadge} style={{ color: meta.color }}>
          {meta.icon}{meta.label}
        </span>
      </div>
      <p className={`${styles.slideTitle} ${dimmed ? styles.slideTitleDimmed : styles.slideTitleActive}`}>{title}</p>
      <div className={styles.slideThumb}><Thumb type={type} /></div>
      <p className={styles.slideDesc}>{desc}</p>
    </div>
  )
}

function SlideModal({ slide, onClose }) {
  const detail = SLIDE_DETAILS[slide.num]
  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader} style={{ backgroundColor: detail.bg }}>
          <div className={styles.modalHeaderRow}>
            <div className={styles.modalHeaderLeft}>
              <div className={styles.modalNumBox}>
                <span className={styles.modalNumText}>{slide.num}</span>
              </div>
              <div>
                <p className={styles.modalPreviewLabel}>Slide Preview</p>
                <h2 className={styles.modalSlideTitle}>{slide.title}</h2>
              </div>
            </div>
            <button onClick={onClose} className={styles.modalCloseBtn}><X size={20} /></button>
          </div>
        </div>
        <div className={styles.modalThumbArea}>
          <div className={styles.modalThumbBox}><Thumb type={slide.type} large /></div>
        </div>
        <div className={styles.modalBody}>
          <p className={styles.modalNotesLabel}>Slide Notes</p>
          <p className={styles.modalNotes}>{detail.notes}</p>
          <div className={styles.modalActions}>
            <button onClick={onClose} className={styles.modalOutlineBtn}><Eye size={14} /> Preview Full Slide</button>
            <button onClick={onClose} className={styles.modalPrimaryBtn}><Download size={14} /> Export Slide</button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Page ── */
export default function DeckGenerationPage() {
  const { analysis, pipelineSteps, loading: analysisLoading, error: analysisError } = useLatestAnalysis()
  const [downloading, setDownloading] = useState(false)
  const [toast, setToast]             = useState(null)
  const [previewSlide, setPreview]    = useState(null)

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const analysisComplete = analysis?.status === 'COMPLETED'

  const slides = useMemo(() => {
    if (analysisComplete) {
      return BASE_SLIDES.map(s => ({ ...s, status: 'complete' }))
    }
    if (pipelineSteps.length > 0) {
      const done  = pipelineSteps.filter(s => s.status === 'COMPLETED').length
      const ratio = done / pipelineSteps.length
      const doneSlides = Math.round(ratio * 12)
      return BASE_SLIDES.map((s, i) => ({
        ...s,
        status: i < doneSlides ? 'complete' : i < doneSlides + 2 ? 'generating' : 'pending',
        type:   i < doneSlides ? s.type : i < doneSlides + 2 ? (i % 2 === 0 ? 'loading' : 'loading2') : 'pending',
      }))
    }
    // Demo fallback
    return BASE_SLIDES.map((s, i) => ({
      ...s,
      status: i < 6 ? 'complete' : i < 8 ? 'generating' : 'pending',
      type:   i < 6 ? s.type : i < 8 ? (i % 2 === 0 ? 'loading' : 'loading2') : 'pending',
    }))
  }, [analysis, pipelineSteps, analysisComplete])

  const completeCount = slides.filter(s => s.status === 'complete').length
  const inProgress    = slides.filter(s => s.status === 'generating').length
  const pending       = slides.filter(s => s.status === 'pending').length

  const handleGenerate = async () => {
    if (downloading || analysisLoading) return
    if (!analysisComplete) {
      showToast(analysisError ?? 'Analysis is still running — please wait…')
      return
    }
    setDownloading(true)
    showToast('Building PowerPoint deck…')
    try {
      await api.generateDeck(analysis.id)
      showToast('Deck downloaded successfully!')
    } catch (e) {
      showToast(`Download failed: ${e.message}`)
    } finally {
      setDownloading(false)
    }
  }

  const btnBg    = (downloading || analysisLoading) ? '#E6CF00' : analysisComplete ? '#FFE700' : '#E5E7EB'
  const btnColor = analysisComplete ? '#1C1C2A' : '#9CA3AF'
  const btnLabel = downloading
    ? <><RefreshCw size={18} strokeWidth={2} style={{ animation: 'spin 1s linear infinite' }} />Downloading…</>
    : analysisLoading
      ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />Analysing Data…</>
      : analysisComplete
        ? <><Download size={18} strokeWidth={2} />Download Client Deck (.pptx)</>
        : <><Wand2 size={18} strokeWidth={2} />Generate Client Deck</>

  return (
    <div className={styles.page}>

      {toast && (
        <div className={styles.toast}>
          <CheckCircle2 size={15} color="#22C55E" />{toast}
        </div>
      )}

      {previewSlide && <SlideModal slide={previewSlide} onClose={() => setPreview(null)} />}

      <div className={styles.inner}>

        {/* Hero card */}
        <div className={`card-glow ${styles.heroCard}`}>
          <div className={styles.heroTop}>
            <div className={styles.heroLeft}>
              <div className={styles.boardBadge}>
                <Award size={14} strokeWidth={2.5} color="#15803D" />
                Board-Level Ready
              </div>
              <div className={styles.heroTitleRow}>
                <div className={styles.slidesIcon}>
                  <div className={styles.slideIconInner}>
                    <div className={styles.slideIconCorner} />
                    <span className={styles.slideIconLetter}>P</span>
                  </div>
                </div>
                <h1 className={styles.heroH1}>
                  Client-Ready Consulting Deck — Generated in 12 Seconds
                </h1>
              </div>
              <p className={styles.heroDesc}>Auto-built from engagement data, insights, and prior projects</p>
              <p className={styles.heroDesc2}>Eliminates hours of manual slide preparation and standardizes delivery across engagements</p>
              <p className={styles.heroCallout}>From raw data to client-ready presentation — instantly</p>
            </div>
            <div className={styles.heroRight}>
              <div className={styles.slidesReadyBadge}>
                <CheckCircle2 size={12} color="#15803D" strokeWidth={2.5} />
                <span className={styles.slidesReadyText}>
                  {analysisComplete
                    ? 'Client-Ready — Approved for Immediate Presentation'
                    : analysisLoading
                      ? 'Analysis pipeline running…'
                      : 'Awaiting data upload'}
                </span>
              </div>
              <p className={styles.slidesCount}>{completeCount} Client-Ready Slides Generated</p>
              <p className={styles.slidesSub}>Auto-synced with latest client and engagement data</p>
            </div>
          </div>

          {/* Metrics strip */}
          <div className={styles.metricsStrip}>
            <p className={styles.metricsStripLabel}>Engagement Impact</p>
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

          {/* Generate / Download button */}
          <div className={styles.generateRow}>
            <button
              onClick={handleGenerate}
              disabled={downloading || analysisLoading}
              className={styles.generateBtn}
              style={{ backgroundColor: btnBg, cursor: (downloading || analysisLoading) ? 'not-allowed' : 'pointer', color: btnColor }}
              onMouseEnter={e => { if (!downloading && !analysisLoading) e.currentTarget.style.opacity = '0.9' }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
            >
              {btnLabel}
            </button>
            {analysisError && !analysisComplete && (
              <p style={{ fontSize: '12px', color: '#DC2626', marginTop: '8px', textAlign: 'center' }}>{analysisError}</p>
            )}
          </div>
        </div>

        {/* Slide grid */}
        <div className={styles.slideGrid}>
          {slides.map(slide => (
            <SlideCard
              key={slide.num}
              {...slide}
              onClick={() => slide.status === 'complete' && setPreview(slide)}
            />
          ))}
        </div>
      </div>

      {/* AI Deck Assistant bar */}
      <div className={styles.assistantBar}>
        <div className={styles.assistantLeft}>
          <div className={styles.assistantIconBox}>
            <span style={{ fontSize: '18px' }}>🤖</span>
          </div>
          <div>
            <p className={styles.assistantTitle}>AI Deck Assistant</p>
            <p className={styles.assistantSub}>
              {downloading
                ? 'Generating PowerPoint file…'
                : analysisLoading
                  ? `Running analysis pipeline… ${pipelineSteps.filter(s => s.status === 'COMPLETED').length}/${pipelineSteps.length || '?'} steps complete`
                  : analysisComplete
                    ? 'All slides complete — click Download to export your deck'
                    : analysisError ?? 'Upload a file on the Data Input page to get started'}
            </p>
          </div>
        </div>
        <div className={styles.assistantStats}>
          {[
            { value: `${completeCount}/12`,                                                                label: 'SLIDES COMPLETE', color: '#16A34A'  },
            { value: String(inProgress),                                                                   label: 'IN PROGRESS',     color: '#111827'  },
            { value: String(pending),                                                                      label: 'PENDING',         color: '#111827'  },
            { value: analysisComplete ? '✓' : analysisLoading ? '…' : '—', label: 'ANALYSIS',        color: analysisComplete ? '#16A34A' : '#9CA3AF' },
          ].map(({ value, label, color }) => (
            <div key={label} className={styles.assistantStatItem}>
              <p className={styles.assistantStatValue} style={{ color }}>{value}</p>
              <p className={styles.assistantStatLabel}>{label}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
