/**
 * DataInputPage.jsx
 *
 * Project:     EY InfroneX Strategic Engagement Dashboard
 * Description: Data input and upload page. Allows the analyst to:
 *                - Connect data sources (ERP, CRM, cloud providers)
 *                - Upload files via drag-and-drop or the native file picker
 *                - Preview sample rows in a modal overlay
 *                - Fix detected format issues (toggle)
 *                - Manage data validation rule sets
 *
 * Interactivity:
 *   - File picker wired through a hidden <input type="file"> via useRef
 *   - Toast notifications on data-source connection clicks
 *   - "View Sample Rows" opens a modal with mock tabular data
 *   - "Fix Format" toggles a green confirmation state
 *   - "Edit" button toggles inline edit mode on rule set rows
 *   - "Add Rule Set" appends a new entry to the rule-sets array
 */

import { useState, useRef } from 'react'
import {
  FileSpreadsheet, Database, Cloud, Zap,
  ArrowUpRight, UploadCloud, ArrowRight,
  CheckCircle2, Plus, Eye, Grid2X2, MoreHorizontal, CheckCircle, X,
} from 'lucide-react'
import styles from './DataInputPage.module.css'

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

function SampleModal({ onClose }) {
  const rows = [
    { id: 'TXN-00412', amount: '$148,250.00', date: '10/03/2023', region: 'EMEA', vendor: 'Apex Software Ltd' },
    { id: 'TXN-00413', amount: '$22,800.00',  date: '10/04/2023', region: 'APAC', vendor: 'CloudBase Pty' },
    { id: 'TXN-00414', amount: '$450,000.00', date: '10/05/2023', region: 'NA',   vendor: 'Meridian Corp' },
    { id: 'TXN-00415', amount: '$10.50',      date: '10-06-2023', region: '',     vendor: 'Vendor#99' },
    { id: 'TXN-00416', amount: '$89,340.00',  date: '10/07/2023', region: 'EMEA', vendor: 'Pinnacle GmbH' },
  ]
  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div>
            <h3 className={styles.modalTitle}>Sample Rows — Q3_Financial_Data_Master.csv</h3>
            <p className={styles.modalSub}>Showing 5 of 1,200,482 rows</p>
          </div>
          <button onClick={onClose} className={styles.modalCloseBtn}><X size={18} /></button>
        </div>
        <div className={styles.modalTableWrapper}>
          <table className={styles.modalTable}>
            <thead>
              <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                {['Transaction_ID', 'Revenue_Amount', 'Transaction_Date', 'Region', 'Vendor'].map(h => (
                  <th key={h} className={styles.modalTh}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #F3F4F6', backgroundColor: i % 2 === 0 ? '#fff' : '#FAFAFA' }}>
                  <td className={styles.modalTd} style={{ color: '#6366F1', fontWeight: 600 }}>{r.id}</td>
                  <td className={styles.modalTd} style={{ color: '#16A34A', fontWeight: 500 }}>{r.amount}</td>
                  <td className={styles.modalTd} style={{ color: r.date.includes('-') ? '#DC2626' : '#374151' }}>{r.date}</td>
                  <td className={styles.modalTd} style={{ color: r.region ? '#374151' : '#FCA5A5' }}>{r.region || 'NULL'}</td>
                  <td className={styles.modalTd} style={{ color: '#374151' }}>{r.vendor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button onClick={onClose} className={styles.modalCloseRowBtn}>Close Preview</button>
      </div>
    </div>
  )
}

function MoreHoriz() {
  return <MoreHorizontal size={16} strokeWidth={1.5} />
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
      <div className={styles.schemaIconBox} style={{ backgroundColor: iconBg, color: iconColor }}>
        {iconChar}
      </div>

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

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={onChange}
      className={styles.toggleTrack}
      style={{ backgroundColor: checked ? '#FFE700' : '#D1D5DB' }}
    >
      <span className={styles.toggleThumb} style={{ left: checked ? '22px' : '2px' }} />
    </button>
  )
}

function DatasourceCard({ icon, iconBg, title, desc, count, status, onArrow }) {
  const live = status === 'live'
  return (
    <div className={`card-glow ${styles.datasourceCard}`}>
      <div className={styles.dsTopRow}>
        <div className={styles.dsIconBox} style={{ backgroundColor: iconBg }}>
          {icon}
        </div>
        <span className={`${styles.dsBadge} ${live ? styles.dsBadgeLive : styles.dsBadgeOff}`}>
          {live ? 'Live' : 'Disconnected'}
        </span>
      </div>
      <p className={styles.dsTitle}>{title}</p>
      <p className={styles.dsDesc}>{desc}</p>
      <div className={styles.dsDivider} />
      <div className={styles.dsFooter}>
        <span className={styles.dsCount}>{count !== undefined ? count : ''}</span>
        <button onClick={onArrow} className={styles.dsArrowBtn}>
          <ArrowUpRight size={16} color="#9CA3AF" />
        </button>
      </div>
    </div>
  )
}

export default function DataInputPage() {
  const [tab, setTab] = useState('All')
  const [drag, setDrag] = useState(false)
  const [gov, setGov] = useState({ pii: true, retention: false })
  const [toast, setToast] = useState(null)
  const [sampleModal, setSampleModal] = useState(false)
  const [formatFixed, setFormatFixed] = useState(false)
  const [ruleSets, setRuleSets] = useState(['Financial Standard'])
  const [editMode, setEditMode] = useState(false)
  const fileInputRef = useRef(null)

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.grid}>

          {/* ── LEFT 295px ── */}
          <div className={styles.leftCol}>
            <div className={styles.colHeading}>
              <h2 className={styles.colTitle}>Data Sources</h2>
              <p className={styles.colSub}>Connect and ingest client data.</p>
            </div>
            <DatasourceCard
              icon={<FileSpreadsheet size={26} color="#16A34A" strokeWidth={1.75} />}
              iconBg="#ECFDF5" title="CSV / XLSX"
              desc="Local file upload. 3 files synced." count={3} status="live"
              onArrow={() => showToast('Opening CSV / XLSX source manager...')}
            />
            <DatasourceCard
              icon={<Database size={26} color="#2563EB" strokeWidth={1.75} />}
              iconBg="#EFF6FF" title="SQL Database"
              desc="PostgreSQL connection active." count={1} status="live"
              onArrow={() => showToast('Opening SQL Database connection settings...')}
            />
            <DatasourceCard
              icon={<Cloud size={26} color="#7C3AED" strokeWidth={1.5} fill="#7C3AED" />}
              iconBg="#F5F3FF" title="API Integration"
              desc="REST API endpoint setup." count={0} status="disconnected"
              onArrow={() => showToast('Opening API Integration setup wizard...')}
            />
            <DatasourceCard
              icon={<Grid2X2 size={26} color="#EA580C" strokeWidth={2} fill="#EA580C" />}
              iconBg="#FFF7ED" title="SharePoint"
              desc="Link corporate drive." count={0} status="disconnected"
              onArrow={() => showToast('Opening SharePoint connector...')}
            />
          </div>

          {/* ── CENTER 1fr (wide) ── */}
          <div className={styles.centerCol}>

            {/* Dark analytics banner */}
            <div className={styles.analyticsBanner}>
              <div className={styles.bannerIconCircle}>
                <Zap size={22} color="#FFE700" fill="#FFE700" />
              </div>
              <div style={{ flexShrink: 0 }}>
                <p className={styles.bannerLabel}>Delivery Acceleration</p>
                <div className={styles.bannerValueRow}>
                  <span className={styles.bannerValue}>4</span>
                  <span className={styles.bannerUnit}>DATASETS<br />READY</span>
                </div>
              </div>
              <div className={styles.bannerDivider} />
              <div style={{ flexShrink: 0 }}>
                <p className={styles.bannerStatLabel}>Total Rows</p>
                <p className={styles.bannerStatValue}>1.2M+</p>
              </div>
              <div className={styles.bannerDivider} />
              <div style={{ flexShrink: 0 }}>
                <p className={styles.bannerStatLabel}>Data Health</p>
                <p className={`${styles.bannerStatValue} ${styles.bannerStatValueGreen}`}>94%</p>
              </div>
            </div>

            {/* Upload Engagement Data */}
            <div className={`card-glow ${styles.uploadCard}`}>
              <div className={styles.uploadCardHeader}>
                <p className={styles.uploadCardTitle}>Upload Engagement Data</p>
                <div className={styles.tabGroup}>
                  {['All', 'CSV/XLSX', 'PDF'].map(t => (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className={`${styles.tabBtn} ${tab === t ? styles.tabBtnActive : ''}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".csv,.xlsx,.pdf"
                style={{ display: 'none' }}
                onChange={e => { if (e.target.files.length) showToast(`${e.target.files.length} file(s) queued for upload`) }}
              />
              <div
                className={styles.dropzone}
                onDragOver={e => { e.preventDefault(); setDrag(true) }}
                onDragLeave={() => setDrag(false)}
                onDrop={e => { e.preventDefault(); setDrag(false); showToast(`${e.dataTransfer.files.length} file(s) queued for upload`) }}
                onClick={() => fileInputRef.current.click()}
                style={{
                  border: `2px dashed ${drag ? '#6366F1' : '#D1D5DB'}`,
                  backgroundColor: drag ? '#F5F3FF' : '#FAFAFA',
                }}
              >
                <UploadCloud size={36} color="#9CA3AF" strokeWidth={1.25} />
                <p className={styles.dropzoneTitle}>Drag and drop your files here</p>
                <p className={styles.dropzoneSub}>or click to browse from your computer</p>
                <div className={styles.dropzoneExtBadge}>
                  {['.csv', '.xlsx', '.pdf'].map(ext => (
                    <span key={ext} className={styles.extBadge}>{ext}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Schema Preview & Profiling */}
            <div className={`card-glow ${styles.schemaCard}`}>
              <div className={styles.schemaCardHeader}>
                <p className={styles.schemaCardTitle}>Schema Preview &amp; Profiling</p>
                <button onClick={() => setSampleModal(true)} className={styles.viewSampleBtn}>
                  <Eye size={13} /> View Sample Rows
                </button>
              </div>
              <div className={styles.schemaFileMeta}>
                <FileSpreadsheet size={14} color="#16A34A" />
                <span className={styles.schemaFileName}>Q3_Financial_Data_Master.csv</span>
                <span className={styles.schemaDot}>•</span>
                <span className={styles.schemaFileSize}>14.2 MB</span>
                <span className={styles.schemaDot}>•</span>
                <span className={styles.schemaSync}>Auto-synced</span>
              </div>

              <SchemaRow
                iconChar="#"
                iconColor="#6366F1" iconBg="#EEF2FF"
                fieldName="Transaction_ID" subLabel="PRIMARY KEY" subColor="#6B7280"
                typePill="String" typeColor="#374151" typeBg="#F3F4F6" typeBorder="#E5E7EB"
                missingPct="0%" missingColor="#16A34A" barColor="#D1D5DB" barFill={0}
                showCheck
                statLine1="Unique: 100%" stat1Color="#111827"
                statLine2="No duplicates found" stat2Color="#9CA3AF"
                action={<button style={{ fontSize: '11px', color: '#6B7280', background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}><MoreHoriz /></button>}
              />
              <SchemaRow
                iconChar="$"
                iconColor="#16A34A" iconBg="#DCFCE7"
                fieldName="Revenue_Amount" subLabel="NUMERIC VALUE" subColor="#6B7280"
                typePill="Float" typeColor="#374151" typeBg="#F3F4F6" typeBorder="#E5E7EB"
                missingPct="2.4%" missingColor="#6B7280" barColor="#D1D5DB" barFill={2.4}
                statLine1="Min: $10.50" stat1Color="#111827"
                statLine2="Max: $450,000.00" stat2Color="#9CA3AF"
                action={<button style={{ fontSize: '11px', color: '#6B7280', background: 'none', border: 'none', cursor: 'pointer', padding: '6px' }}><MoreHoriz /></button>}
              />
              <SchemaRow
                iconChar="▦"
                iconColor="#EA580C" iconBg="#FFF7ED"
                fieldName="Transaction_Date" subLabel="REQUIRES ATTENTION" subColor="#DC2626"
                typePill="String (Invalid)" typeColor="#DC2626" typeBg="#FEF2F2" typeBorder="#FECACA"
                missingPct="15%" missingColor="#DC2626" barColor="#FECACA" barFill={15} barActive="#EF4444"
                statLine1="Mixed Formats" stat1Color="#DC2626"
                statLine2="MM/DD/YY &amp; DD-MM-YYYY" stat2Color="#9CA3AF"
                action={
                  <button
                    onClick={() => { setFormatFixed(true); showToast('Transaction_Date reformatted to ISO 8601. 0% missing.') }}
                    style={{
                      fontSize: '12px', fontWeight: 600,
                      color: formatFixed ? '#16A34A' : '#374151',
                      border: `1.5px solid ${formatFixed ? '#16A34A' : '#D1D5DB'}`,
                      background: formatFixed ? '#DCFCE7' : '#fff', cursor: 'pointer',
                      padding: '5px 14px', borderRadius: '8px', whiteSpace: 'nowrap', transition: 'all 0.2s',
                    }}
                  >
                    {formatFixed ? '✓ Fixed' : 'Fix Format'}
                  </button>
                }
                isLast
              />
            </div>
          </div>

          {/* ── RIGHT 268px ── */}
          <div className={styles.rightCol}>

            {/* Engagement Objectives */}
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

            {/* Textarea */}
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
                  { key: 'pii', label: 'Auto-Mask PII', sub: 'Hide names, SSNs, emails' },
                  { key: 'retention', label: 'Strict Retention', sub: 'Auto-delete after 30 days' },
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

            {/* Field Mapping Rules */}
            <div className={`card-glow ${styles.mappingCard}`}>
              <div className={styles.mappingHeader}>
                <p className={styles.mappingLabel}>Field Mapping Rules</p>
                <button
                  onClick={() => { setEditMode(v => !v); showToast(editMode ? 'Field mapping rules saved.' : 'Editing field mapping rules...') }}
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
                {[['Revenue_Amount', 'Gross_Rev'], ['Txn_Date', 'Date_Standard']].map(([from, to], i) => (
                  <div key={i} className={`${styles.mappingTableRow} ${i === 0 ? styles.mappingTableRowBorder : ''}`}>
                    <span className={styles.mappingCell}>{from}</span>
                    <ArrowRight size={11} color="#9CA3AF" />
                    <span className={styles.mappingCell}>{to}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => { const name = `Custom Rule ${ruleSets.length}`; setRuleSets(s => [...s, name]); showToast(`Rule set "${name}" added.`) }}
                className={styles.addRuleBtn}
              >
                <Plus size={13} /> Add Rule Set
              </button>
            </div>
          </div>

        </div>
      </div>
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
      {sampleModal && <SampleModal onClose={() => setSampleModal(false)} />}
    </div>
  )
}
