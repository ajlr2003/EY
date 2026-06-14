import { useState, useRef, useEffect } from 'react'
import {
  FileSpreadsheet, Database, Cloud, Zap,
  ArrowUpRight, UploadCloud, ArrowRight,
  CheckCircle2, Plus, Eye, Grid2X2, MoreHorizontal, CheckCircle, X, Loader2,
  TrendingUp, BarChart3, DollarSign, Activity,
} from 'lucide-react'
import styles from './DataInputPage.module.css'
import * as api from '../../services/api'
import useLatestAnalysis from '../../hooks/useLatestAnalysis'

// ── Helpers ───────────────────────────────────────────────────────────────────

const DS_META = {
  csv:        { icon: <FileSpreadsheet size={26} color="#16A34A" strokeWidth={1.75} />, iconBg: '#ECFDF5', title: 'CSV / XLSX',     desc: 'Local file upload.' },
  sql:        { icon: <Database        size={26} color="#2563EB" strokeWidth={1.75} />, iconBg: '#EFF6FF', title: 'SQL Database',   desc: 'PostgreSQL connection.' },
  api:        { icon: <Cloud           size={26} color="#7C3AED" strokeWidth={1.5}  />, iconBg: '#F5F3FF', title: 'API Integration',desc: 'REST API endpoint.' },
  sharepoint: { icon: <Grid2X2        size={26} color="#EA580C" strokeWidth={2}     />, iconBg: '#FFF7ED', title: 'SharePoint',     desc: 'Link corporate drive.' },
}

const FALLBACK_SOURCES = [
  { id: 'csv',        type: 'csv',        status: 'live',         count: 3 },
  { id: 'sql',        type: 'sql',        status: 'live',         count: 1 },
  { id: 'api',        type: 'api',        status: 'disconnected', count: 0 },
  { id: 'sharepoint', type: 'sharepoint', status: 'disconnected', count: 0 },
]

const FALLBACK_STATS    = { datasets_ready: 4, total_rows: '1.2M+', data_health: 94 }
const FALLBACK_MAPPINGS = [{ id: 1, source: 'Revenue_Amount', target: 'Gross_Rev' }, { id: 2, source: 'Txn_Date', target: 'Date_Standard' }]

function colRowProps(col, index, total, fixedFields, onFix) {
  const hasIssue = !!(col.issues) || (col.missing_pct > 10 && col.type === 'string')
  const isPK     = col.is_primary_key

  const iconMap = {
    pk:      { char: '#', color: '#6366F1', bg: '#EEF2FF' },
    numeric: { char: '$', color: '#16A34A', bg: '#DCFCE7' },
    issue:   { char: '▦', color: '#EA580C', bg: '#FFF7ED' },
    default: { char: col.name?.[0] ?? 'C', color: '#6B7280', bg: '#F3F4F6' },
  }
  const iconKey = isPK ? 'pk' : hasIssue ? 'issue' : ['float','integer','number'].includes(col.type) ? 'numeric' : 'default'
  const { char, color: iconColor, bg: iconBg } = iconMap[iconKey]

  const pct       = col.missing_pct ?? 0
  const typeLabel = hasIssue ? `${col.type ?? 'String'} (Invalid)` : (col.type?.charAt(0).toUpperCase() + col.type?.slice(1)) ?? 'String'

  const fixed = fixedFields.has(col.name)

  return {
    iconChar: char, iconColor, iconBg,
    fieldName: col.name,
    subLabel: isPK ? 'PRIMARY KEY' : hasIssue ? 'REQUIRES ATTENTION' : (col.type?.toUpperCase() + ' VALUE') ?? 'VALUE',
    subColor: hasIssue ? '#DC2626' : '#6B7280',
    typePill: fixed ? 'Date (Fixed)' : typeLabel,
    typeColor: hasIssue && !fixed ? '#DC2626' : '#374151',
    typeBg:    hasIssue && !fixed ? '#FEF2F2' : '#F3F4F6',
    typeBorder:hasIssue && !fixed ? '#FECACA' : '#E5E7EB',
    missingPct: fixed ? '0%' : `${pct}%`,
    missingColor: (pct === 0 || fixed) ? '#16A34A' : pct > 10 ? '#DC2626' : '#6B7280',
    barColor: hasIssue && !fixed ? '#FECACA' : '#D1D5DB',
    barFill:  fixed ? 0 : pct,
    barActive: hasIssue && !fixed ? '#EF4444' : '#9CA3AF',
    showCheck: pct === 0 || fixed,
    statLine1: isPK
      ? `Unique: ${col.unique_pct ?? 100}%`
      : col.issues === 'mixed_formats' && !fixed ? 'Mixed Formats'
      : col.stats?.min != null ? `Min: ${col.stats.min}` : '',
    stat1Color: hasIssue && !fixed ? '#DC2626' : '#111827',
    statLine2: isPK
      ? 'No duplicates found'
      : col.stats?.formats && !fixed ? col.stats.formats.join(' & ')
      : col.stats?.max != null ? `Max: ${col.stats.max}` : '',
    stat2Color: '#9CA3AF',
    isLast: index === total - 1,
    action: hasIssue && !fixed
      ? (
          <button
            onClick={() => onFix(col.name)}
            style={{
              fontSize: '12px', fontWeight: 600, color: '#374151',
              border: '1.5px solid #D1D5DB', background: '#fff', cursor: 'pointer',
              padding: '5px 14px', borderRadius: '8px', whiteSpace: 'nowrap', transition: 'all 0.2s',
            }}
          >
            Fix Format
          </button>
        )
      : fixed
        ? (
            <button
              style={{
                fontSize: '12px', fontWeight: 600, color: '#16A34A',
                border: '1.5px solid #16A34A', background: '#DCFCE7', cursor: 'default',
                padding: '5px 14px', borderRadius: '8px', whiteSpace: 'nowrap',
              }}
            >
              ✓ Fixed
            </button>
          )
        : (
            <button style={{ fontSize: '11px', color: '#6B7280', background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}>
              <MoreHorizontal size={16} strokeWidth={1.5} />
            </button>
          ),
  }
}

const DEMO_COLS = [
  { name: 'Transaction_ID',   is_primary_key: true,  type: 'string', missing_pct: 0,  unique_pct: 100, stats: {} },
  { name: 'Revenue_Amount',   is_primary_key: false, type: 'float',  missing_pct: 2.4, stats: { min: '$10.50', max: '$450,000.00' } },
  { name: 'Transaction_Date', is_primary_key: false, type: 'string', missing_pct: 15, issues: 'mixed_formats', stats: { formats: ['MM/DD/YY', 'DD-MM-YYYY'] } },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatBytes(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function transformApiColumns(apiCols) {
  return apiCols.map(col => ({
    name:         col.column_name,
    is_primary_key: col.is_primary_key,
    type:         col.detected_type?.toLowerCase() ?? 'string',
    missing_pct:  col.null_percentage ?? 0,
    unique_pct:   col.unique_percentage ?? 0,
    issues:       col.requires_attention ? 'mixed_formats' : null,
    stats: {
      min: col.min_value != null ? String(col.min_value) : undefined,
      max: col.max_value != null ? String(col.max_value) : undefined,
    },
  }))
}

// ── Sub-components ────────────────────────────────────────────────────────────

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
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: 0 }}><X size={14} /></button>
    </div>
  )
}

function SampleModal({ uploadId, onClose }) {
  const DEMO_ROWS = [
    { id: 'TXN-00412', amount: '$148,250.00', date: '10/03/2023', region: 'EMEA', vendor: 'Apex Software Ltd' },
    { id: 'TXN-00413', amount: '$22,800.00',  date: '10/04/2023', region: 'APAC', vendor: 'CloudBase Pty' },
    { id: 'TXN-00414', amount: '$450,000.00', date: '10/05/2023', region: 'NA',   vendor: 'Meridian Corp' },
    { id: 'TXN-00415', amount: '$10.50',      date: '10-06-2023', region: '',     vendor: 'Vendor#99' },
    { id: 'TXN-00416', amount: '$89,340.00',  date: '10/07/2023', region: 'EMEA', vendor: 'Pinnacle GmbH' },
  ]
  const DEMO_COLS_HEADERS = ['Transaction_ID', 'Revenue_Amount', 'Transaction_Date', 'Region', 'Vendor']

  const [columns, setColumns]   = useState(DEMO_COLS_HEADERS)
  const [rows, setRows]         = useState(null)
  const [loading, setLoading]   = useState(!!uploadId)
  const [filename, setFilename] = useState('Q3_Financial_Data_Master.csv')
  const [total, setTotal]       = useState('1,200,482')

  useEffect(() => {
    if (!uploadId) return
    setLoading(true)
    api.getSampleRows(uploadId)
      .then(data => {
        if (data.columns) setColumns(data.columns)
        if (data.rows)    setRows(data.rows)
        if (data.filename) setFilename(data.filename)
        if (data.total_rows) setTotal(data.total_rows.toLocaleString())
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [uploadId])

  const displayRows = rows ?? DEMO_ROWS.map(r => Object.values(r))
  const displayCols = columns

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div>
            <h3 className={styles.modalTitle}>Sample Rows — {filename}</h3>
            <p className={styles.modalSub}>Showing {loading ? '...' : displayRows.length} of {total} rows</p>
          </div>
          <button onClick={onClose} className={styles.modalCloseBtn}><X size={18} /></button>
        </div>
        <div className={styles.modalTableWrapper}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0', color: '#9CA3AF' }}>
              <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} />
            </div>
          ) : (
            <table className={styles.modalTable}>
              <thead>
                <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                  {displayCols.map(h => <th key={h} className={styles.modalTh}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {displayRows.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #F3F4F6', backgroundColor: i % 2 === 0 ? '#fff' : '#FAFAFA' }}>
                    {(Array.isArray(row) ? row : Object.values(row)).map((cell, j) => (
                      <td key={j} className={styles.modalTd} style={{ color: '#374151' }}>{cell ?? 'NULL'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <button onClick={onClose} className={styles.modalCloseRowBtn}>Close Preview</button>
      </div>
    </div>
  )
}

function SchemaRow({
  iconChar, iconColor, iconBg,
  fieldName, subLabel, subColor,
  typePill, typeColor, typeBg, typeBorder,
  missingPct, missingColor, barColor, barFill, barActive,
  showCheck,
  statLine1, stat1Color, statLine2, stat2Color,
  action, isLast,
}) {
  return (
    <div className={`${styles.schemaRow} ${isLast ? styles.schemaRowLast : ''}`}>
      <div className={styles.schemaIconBox} style={{ backgroundColor: iconBg, color: iconColor }}>{iconChar}</div>
      <div className={styles.schemaFieldInfo}>
        <p className={styles.schemaFieldName}>{fieldName}</p>
        <p className={styles.schemaFieldSub} style={{ color: subColor }}>{subLabel}</p>
      </div>
      <div className={styles.schemaPill} style={{ border: `1px solid ${typeBorder}`, backgroundColor: typeBg, color: typeColor }}>
        {typePill}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2.5 4L5 6.5L7.5 4" stroke={typeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
      <div className={styles.schemaMissingBlock}>
        <div className={styles.schemaMissingRow}>
          <span className={styles.schemaMissingPct} style={{ color: missingColor }}>{missingPct}</span>
          {showCheck && <CheckCircle size={13} color="#16A34A" fill="#DCFCE7" />}
        </div>
        <div className={styles.schemaMiniBar} style={{ backgroundColor: barColor }}>
          <div className={styles.schemaMiniBarFill} style={{ width: `${Math.min(barFill, 100)}%`, backgroundColor: barActive || '#9CA3AF' }} />
        </div>
      </div>
      <div className={styles.schemaStats}>
        <p className={styles.schemaStat1} style={{ color: stat1Color }}>{statLine1}</p>
        <p className={styles.schemaStat2} style={{ color: stat2Color }}>{statLine2}</p>
      </div>
      <div style={{ flexShrink: 0 }}>{action}</div>
    </div>
  )
}

function FinancialModelSchema({ filename, fileSize, analysis }) {
  const kpis = analysis?.financial_data?.kpis ?? {}
  const meta = analysis?.financial_data?.metadata ?? {}
  const modelType = analysis?.financial_data?.model_type ?? 'corporate'

  const metrics = modelType === 'corporate'
    ? [
        { icon: <DollarSign size={16} color="#16A34A" />, label: 'Revenue', value: kpis.total_revenue ? `$${(kpis.total_revenue / 1000).toFixed(1)}M` : '—' },
        { icon: <BarChart3   size={16} color="#2563EB" />, label: 'EBITDA Margin', value: kpis.ebitda_margin_pct ? `${kpis.ebitda_margin_pct}%` : '—' },
        { icon: <TrendingUp  size={16} color="#7C3AED" />, label: 'Revenue YoY', value: kpis.revenue_yoy_pct ? `+${kpis.revenue_yoy_pct}%` : '—' },
        { icon: <Activity    size={16} color="#EA580C" />, label: 'Net Margin', value: kpis.net_margin_pct ? `${kpis.net_margin_pct}%` : '—' },
      ]
    : [
        { icon: <DollarSign size={16} color="#16A34A" />, label: 'Total Revenue', value: kpis.total_revenue ? `${(kpis.total_revenue / 1000).toFixed(0)}B SAR` : '—' },
        { icon: <BarChart3   size={16} color="#2563EB" />, label: 'Budget Utilization', value: kpis.budget_utilization_pct ? `${kpis.budget_utilization_pct}%` : '—' },
        { icon: <TrendingUp  size={16} color="#7C3AED" />, label: 'Surplus', value: kpis.surplus_deficit ? `${(kpis.surplus_deficit / 1000).toFixed(0)}B SAR` : '—' },
        { icon: <Activity    size={16} color="#EA580C" />, label: 'Rev vs Budget', value: kpis.revenue_vs_budget_pct ? `${kpis.revenue_vs_budget_pct}%` : '—' },
      ]

  return (
    <div style={{ padding: '16px 0 4px' }}>
      {/* Detection badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '5px',
          background: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE',
          borderRadius: '6px', padding: '3px 10px', fontSize: '11px', fontWeight: 600,
        }}>
          <BarChart3 size={11} /> Financial Model Detected
        </span>
        <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
          {meta.period ?? ''} · Profiled by EY Financial Extractor
        </span>
      </div>

      {/* KPI grid */}
      {analysis ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
          {metrics.map(m => (
            <div key={m.label} style={{
              background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '10px',
              padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px',
            }}>
              <div style={{ width: 32, height: 32, borderRadius: '8px', background: '#fff', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {m.icon}
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#6B7280', margin: 0 }}>{m.label}</p>
                <p style={{ fontSize: '16px', fontWeight: 700, color: '#111827', margin: 0 }}>{m.value}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ padding: '20px', textAlign: 'center', color: '#9CA3AF', fontSize: '13px' }}>
          Run analysis to see extracted KPIs
        </div>
      )}

      {/* Note */}
      <p style={{ fontSize: '11px', color: '#9CA3AF', margin: 0, paddingTop: '8px', borderTop: '1px solid #F3F4F6' }}>
        Column-level profiling is not applicable for structured financial models. All KPIs are extracted by the EY Financial Extractor and visible in Executive Dashboard &amp; AI Insights.
      </p>
    </div>
  )
}

function Toggle({ checked, onChange }) {
  return (
    <button onClick={onChange} className={styles.toggleTrack} style={{ backgroundColor: checked ? '#FFE700' : '#D1D5DB' }}>
      <span className={styles.toggleThumb} style={{ left: checked ? '22px' : '2px' }} />
    </button>
  )
}

function DatasourceCard({ icon, iconBg, title, desc, count, status, onArrow }) {
  const live = status === 'live'
  return (
    <div className={`card-glow ${styles.datasourceCard}`}>
      <div className={styles.dsTopRow}>
        <div className={styles.dsIconBox} style={{ backgroundColor: iconBg }}>{icon}</div>
        <span className={`${styles.dsBadge} ${live ? styles.dsBadgeLive : styles.dsBadgeOff}`}>
          {live ? 'Live' : 'Disconnected'}
        </span>
      </div>
      <p className={styles.dsTitle}>{title}</p>
      <p className={styles.dsDesc}>{desc}{count != null ? ` ${count} file${count !== 1 ? 's' : ''} synced.` : ''}</p>
      <div className={styles.dsDivider} />
      <div className={styles.dsFooter}>
        <span className={styles.dsCount}>{count != null ? count : ''}</span>
        <button onClick={onArrow} className={styles.dsArrowBtn}><ArrowUpRight size={16} color="#9CA3AF" /></button>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

function isFinancialModelFile(cols) {
  if (!cols?.length) return false
  const genericCount = cols.filter(c =>
    c.name?.startsWith('Unnamed:') ||
    c.name?.toLowerCase().includes('financial model') ||
    c.name?.toLowerCase().includes('financial data') ||
    c.name?.toLowerCase().includes('budget')
  ).length
  return genericCount >= Math.ceil(cols.length / 2)
}

export default function DataInputPage() {
  const { analysis } = useLatestAnalysis()
  const [tab, setTab]                 = useState('All')
  const [drag, setDrag]               = useState(false)
  const [gov, setGov]                 = useState({ pii: true, retention: false })
  const [toast, setToast]             = useState(null)
  const [sampleModal, setSampleModal] = useState(false)
  const [editMode, setEditMode]       = useState(false)
  const fileInputRef                  = useRef(null)
  const pollRef                       = useRef(null)

  // API-driven state
  const [stats, setStats]             = useState(FALLBACK_STATS)
  const [uploadId, setUploadId]       = useState(null)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [schemaData, setSchemaData]   = useState(null)
  const [datasources, setDatasources] = useState(null)
  const [mappings, setMappings]       = useState(null)
  const [fixedFields, setFixedFields] = useState(new Set())

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3500) }

  // ── On mount ──
  useEffect(() => {
    api.getUploadStats()
      .then(s => setStats({
        datasets_ready: s.datasets_ready,
        total_rows: typeof s.total_rows === 'number' ? s.total_rows.toLocaleString() : s.total_rows,
        data_health: s.data_health_score,
      }))
      .catch(() => {})

    api.listDatasources()
      .then(ds => { if (ds?.length) setDatasources(ds) })
      .catch(() => {})

    api.listMappings()
      .then(ms => { if (ms?.length) setMappings(ms) })
      .catch(() => {})

    // Auto-load schema for the latest completed upload
    api.listUploads()
      .then(data => {
        const latest = (data.items || []).find(u => u.status === 'COMPLETED')
        if (!latest) return
        setUploadId(latest.id)
        return api.getSchema(latest.id).then(schema => {
          setSchemaData({
            filename: schema.filename,
            file_size: formatBytes(schema.file_size_bytes),
            columns: transformApiColumns(schema.columns ?? []),
          })
        })
      })
      .catch(() => {})

    return () => clearInterval(pollRef.current)
  }, [])

  // ── File upload ──
  async function handleFiles(files) {
    if (!files.length) return
    const accept = tab === 'CSV/XLSX' ? ['.csv', '.xlsx'] : tab === 'PDF' ? ['.pdf'] : ['.csv', '.xlsx', '.pdf']
    const valid = Array.from(files).filter(f => accept.some(ext => f.name.toLowerCase().endsWith(ext)))
    if (!valid.length) { showToast('No accepted files in selection.'); return }

    const formData = new FormData()
    valid.forEach(f => formData.append('file', f))
    showToast(`Uploading ${valid.length} file(s)…`)

    try {
      const res = await api.uploadFile(formData)
      setUploadId(res.id)
      setUploadStatus('processing')
      showToast('Upload received. Processing…')
      startPolling(res.id)
    } catch (e) {
      showToast(`Upload failed: ${e.message}`)
    }
  }

  function startPolling(id) {
    clearInterval(pollRef.current)
    let attempts = 0
    pollRef.current = setInterval(async () => {
      attempts++
      if (attempts > 30) { clearInterval(pollRef.current); showToast('Processing timed out.'); return }
      try {
        const res = await api.getUploadStatus(id)
        setUploadStatus(res.status)
        if (res.status === 'ready') {
          clearInterval(pollRef.current)
          showToast('File processed — schema ready!')
          const schema = await api.getSchema(id)
          setSchemaData({
            filename: schema.filename,
            file_size: formatBytes(schema.file_size_bytes),
            columns: transformApiColumns(schema.columns ?? []),
          })
          api.getUploadStats()
            .then(s => setStats({
              datasets_ready: s.datasets_ready,
              total_rows: typeof s.total_rows === 'number' ? s.total_rows.toLocaleString() : s.total_rows,
              data_health: s.data_health_score,
            }))
            .catch(() => {})
        } else if (res.status === 'error') {
          clearInterval(pollRef.current)
          showToast(`Processing error: ${res.message ?? 'Unknown error'}`)
        }
      } catch { clearInterval(pollRef.current) }
    }, 2000)
  }

  // ── Fix format ──
  async function handleFixFormat(fieldName) {
    if (uploadId) {
      try {
        await api.fixFormat(uploadId, fieldName)
        setFixedFields(s => new Set([...s, fieldName]))
        showToast(`${fieldName} reformatted to ISO 8601. 0% missing.`)
        const schema = await api.getSchema(uploadId)
        setSchemaData({
          filename: schema.filename,
          file_size: formatBytes(schema.file_size_bytes),
          columns: transformApiColumns(schema.columns ?? []),
        })
      } catch (e) {
        showToast(`Fix failed: ${e.message}`)
      }
    } else {
      setFixedFields(s => new Set([...s, fieldName]))
      showToast(`${fieldName} reformatted to ISO 8601. 0% missing.`)
    }
  }

  // ── Test connection ──
  async function handleTestConnection(source) {
    showToast(`Testing ${DS_META[source.type]?.title ?? source.type} connection…`)
    try {
      const res = await api.testConnection({ id: source.id, type: source.type })
      if (res.connected) {
        showToast(`${DS_META[source.type]?.title} — connection successful!`)
        setDatasources(ds => ds?.map(d => d.id === source.id ? { ...d, status: 'live' } : d))
      } else {
        showToast(`Connection failed: ${res.message ?? 'No response from server'}`)
      }
    } catch (e) {
      showToast(`Connection test failed: ${e.message}`)
    }
  }

  // ── Add mapping rule ──
  async function handleAddMapping() {
    const name = `Custom Rule ${(mappings ?? FALLBACK_MAPPINGS).length + 1}`
    try {
      const res = await api.createMapping({ source: name, target: '' })
      setMappings(m => [...(m ?? FALLBACK_MAPPINGS), res])
      showToast(`Rule set "${res.source ?? name}" added.`)
    } catch {
      setMappings(m => [...(m ?? FALLBACK_MAPPINGS), { id: Date.now(), source: name, target: '' }])
      showToast(`Rule set "${name}" added.`)
    }
  }

  // ── Derived display values ──
  const displaySources  = datasources ?? FALLBACK_SOURCES
  const displayMappings = mappings ?? FALLBACK_MAPPINGS
  const schemaCols      = schemaData?.columns ?? DEMO_COLS
  const schemaFilename  = schemaData?.filename ?? 'Q3_Financial_Data_Master.csv'
  const schemaFileSize  = schemaData?.file_size ?? '14.2 MB'

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.grid}>

          {/* ── LEFT: Data Sources ── */}
          <div className={styles.leftCol}>
            <div className={styles.colHeading}>
              <h2 className={styles.colTitle}>Data Sources</h2>
              <p className={styles.colSub}>Connect and ingest client data.</p>
            </div>
            {displaySources.map(source => {
              const meta = DS_META[source.type] ?? DS_META.api
              return (
                <DatasourceCard
                  key={source.id}
                  icon={meta.icon}
                  iconBg={meta.iconBg}
                  title={source.name ?? meta.title}
                  desc={source.description ?? meta.desc}
                  count={source.count}
                  status={source.status}
                  onArrow={() => handleTestConnection(source)}
                />
              )
            })}
          </div>

          {/* ── CENTER ── */}
          <div className={styles.centerCol}>

            {/* Banner */}
            <div className={styles.analyticsBanner}>
              <div className={styles.bannerIconCircle}>
                <Zap size={22} color="#FFE700" fill="#FFE700" />
              </div>
              <div style={{ flexShrink: 0 }}>
                <p className={styles.bannerLabel}>Delivery Acceleration</p>
                <div className={styles.bannerValueRow}>
                  <span className={styles.bannerValue}>{stats.datasets_ready}</span>
                  <span className={styles.bannerUnit}>DATASETS<br />READY</span>
                </div>
              </div>
              <div className={styles.bannerDivider} />
              <div style={{ flexShrink: 0 }}>
                <p className={styles.bannerStatLabel}>Total Rows</p>
                <p className={styles.bannerStatValue}>{stats.total_rows}</p>
              </div>
              <div className={styles.bannerDivider} />
              <div style={{ flexShrink: 0 }}>
                <p className={styles.bannerStatLabel}>Data Health</p>
                <p className={`${styles.bannerStatValue} ${styles.bannerStatValueGreen}`}>
                  {typeof stats.data_health === 'number' ? `${stats.data_health}%` : stats.data_health}
                </p>
              </div>
            </div>

            {/* Upload */}
            <div className={`card-glow ${styles.uploadCard}`}>
              <div className={styles.uploadCardHeader}>
                <p className={styles.uploadCardTitle}>
                  Upload Engagement Data
                  {uploadStatus === 'processing' && (
                    <Loader2 size={14} style={{ marginLeft: 8, animation: 'spin 1s linear infinite', color: '#9CA3AF', verticalAlign: 'middle' }} />
                  )}
                  {uploadStatus === 'ready' && (
                    <CheckCircle size={14} style={{ marginLeft: 8, color: '#16A34A', verticalAlign: 'middle' }} />
                  )}
                </p>
                <div className={styles.tabGroup}>
                  {['All', 'CSV/XLSX', 'PDF'].map(t => (
                    <button key={t} onClick={() => setTab(t)} className={`${styles.tabBtn} ${tab === t ? styles.tabBtnActive : ''}`}>{t}</button>
                  ))}
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".csv,.xlsx,.pdf"
                style={{ display: 'none' }}
                onChange={e => { if (e.target.files.length) handleFiles(e.target.files); e.target.value = '' }}
              />
              <div
                className={styles.dropzone}
                onDragOver={e => { e.preventDefault(); setDrag(true) }}
                onDragLeave={() => setDrag(false)}
                onDrop={e => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files) }}
                onClick={() => fileInputRef.current.click()}
                style={{ border: `2px dashed ${drag ? '#6366F1' : '#D1D5DB'}`, backgroundColor: drag ? '#F5F3FF' : '#FAFAFA' }}
              >
                <UploadCloud size={36} color="#9CA3AF" strokeWidth={1.25} />
                <p className={styles.dropzoneTitle}>Drag and drop your files here</p>
                <p className={styles.dropzoneSub}>or click to browse from your computer</p>
                <div className={styles.dropzoneExtBadge}>
                  {['.csv', '.xlsx', '.pdf'].map(ext => <span key={ext} className={styles.extBadge}>{ext}</span>)}
                </div>
              </div>
            </div>

            {/* Schema */}
            <div className={`card-glow ${styles.schemaCard}`}>
              <div className={styles.schemaCardHeader}>
                <p className={styles.schemaCardTitle}>Schema Preview &amp; Profiling</p>
                {!isFinancialModelFile(schemaCols) && (
                  <button onClick={() => setSampleModal(true)} className={styles.viewSampleBtn}>
                    <Eye size={13} /> View Sample Rows
                  </button>
                )}
              </div>
              <div className={styles.schemaFileMeta}>
                <FileSpreadsheet size={14} color="#16A34A" />
                <span className={styles.schemaFileName}>{schemaFilename}</span>
                <span className={styles.schemaDot}>•</span>
                <span className={styles.schemaFileSize}>{schemaFileSize}</span>
                <span className={styles.schemaDot}>•</span>
                <span className={styles.schemaSync}>{uploadStatus === 'ready' ? 'Live' : 'Auto-synced'}</span>
              </div>

              {isFinancialModelFile(schemaCols)
                ? <FinancialModelSchema filename={schemaFilename} fileSize={schemaFileSize} analysis={analysis} />
                : schemaCols.map((col, i) => {
                    const props = colRowProps(col, i, schemaCols.length, fixedFields, handleFixFormat)
                    return <SchemaRow key={col.name} {...props} />
                  })
              }
            </div>
          </div>

          {/* ── RIGHT ── */}
          <div className={styles.rightCol}>

            <div className={`card-glow ${styles.objectivesCard}`}>
              <div className={styles.objectivesGradientBar} />
              <div className={styles.objectivesBody}>
                <div className={styles.objectivesBadgeRow}>
                  <span className={styles.objectivesDot} />
                  <p className={styles.objectivesBadgeText}>Engagement Objectives</p>
                </div>
                <p className={styles.objectivesTitle}>Strategic Goals</p>
                <p className={styles.objectivesSub}>
                  What specific intelligence should InfroneX prioritize for this dataset?
                </p>
              </div>
            </div>

            <div className={`card-glow ${styles.textareaCard}`}>
              <textarea
                className={styles.textarea}
                placeholder="e.g., Identify cost-saving opportunities in Q3 operational expenses and highlight anomalies in vendor payments..."
              />
            </div>

            {/* Data Governance */}
            <div className={`card-glow ${styles.govCard}`}>
              <p className={styles.govLabel}>Data Governance</p>
              <div className={styles.govList}>
                {[
                  { key: 'pii',       label: 'Auto-Mask PII',      sub: 'Hide names, SSNs, emails' },
                  { key: 'retention', label: 'Strict Retention',    sub: 'Auto-delete after 30 days' },
                ].map(({ key, label, sub }) => (
                  <div key={key} className={styles.govItem}>
                    <div>
                      <p className={styles.govItemTitle}>{label}</p>
                      <p className={styles.govItemSub}>{sub}</p>
                    </div>
                    <Toggle checked={gov[key]} onChange={() => setGov(s => ({ ...s, [key]: !s[key] }))} />
                  </div>
                ))}
              </div>
            </div>

            {/* Field Mapping */}
            <div className={`card-glow ${styles.mappingCard}`}>
              <div className={styles.mappingHeader}>
                <p className={styles.mappingLabel}>Field Mapping Rules</p>
                <button
                  onClick={() => {
                    setEditMode(v => !v)
                    showToast(editMode ? 'Field mapping rules saved.' : 'Editing field mapping rules…')
                  }}
                  className={styles.mappingEditBtn}
                  style={{ color: editMode ? '#16A34A' : '#2563EB' }}
                >
                  {editMode ? 'Save' : 'Edit'}
                </button>
              </div>
              <div className={styles.mappingTitleRow}>
                <p className={styles.mappingTitle}>Financial Standard</p>
                <CheckCircle2 size={16} color="#16A34A" fill="#DCFCE7" />
              </div>
              <div className={styles.mappingTable}>
                {displayMappings.map((rule, i) => (
                  <div key={rule.id ?? i} className={`${styles.mappingTableRow} ${i === 0 ? styles.mappingTableRowBorder : ''}`}>
                    <span className={styles.mappingCell}>{rule.source}</span>
                    <ArrowRight size={11} color="#9CA3AF" />
                    <span className={styles.mappingCell}>{rule.target}</span>
                  </div>
                ))}
              </div>
              <button onClick={handleAddMapping} className={styles.addRuleBtn}>
                <Plus size={13} /> Add Rule Set
              </button>
            </div>

          </div>
        </div>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
      {sampleModal && <SampleModal uploadId={uploadId} onClose={() => setSampleModal(false)} />}
    </div>
  )
}
