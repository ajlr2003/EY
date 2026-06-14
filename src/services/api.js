async function request(method, path, body, isFormData = false) {
  const opts = { method, headers: {} }
  if (body && isFormData) {
    opts.body = body
  } else if (body) {
    opts.headers['Content-Type'] = 'application/json'
    opts.body = JSON.stringify(body)
  }
  const res = await fetch(path, opts)
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`${res.status}: ${text}`)
  }
  return res.json()
}

// ── Uploads ──────────────────────────────────────────────────────────────────
export const uploadFile        = (formData, ws = 'apex-capital-group') =>
  request('POST', `/api/v1/uploads?workspace_id=${ws}&mask_pii=false`, formData, true)
export const listUploads       = (ws = 'apex-capital-group') => request('GET', `/api/v1/uploads?workspace_id=${ws}`)
export const getUploadStats    = (ws = 'apex-capital-group') => request('GET',  `/api/v1/uploads/stats?workspace_id=${ws}`)
export const getUploadStatus   = (id)          => request('GET',  `/api/v1/uploads/${id}`)

// ── Data Sources ──────────────────────────────────────────────────────────────
export const listDatasources   = (ws = 'apex-capital-group') => request('GET',    `/api/v1/data-sources?workspace_id=${ws}`)
export const createDatasource  = (data)        => request('POST',   '/api/v1/data-sources', data)
export const updateDatasource  = (id, data)    => request('PUT',    `/api/v1/data-sources/${id}`, data)
export const deleteDatasource  = (id)          => request('DELETE', `/api/v1/data-sources/${id}`)
export const testConnection    = (data)        => request('POST',   `/api/v1/data-sources/${data.id}/test-connection`, data)

// ── Schema Profiling ──────────────────────────────────────────────────────────
export const getSchema         = (id)          => request('GET',  `/api/v1/schema/${id}`)
export const getSampleRows     = (id)          => request('GET',  `/api/v1/schema/${id}/sample-rows`)
export const fixFormat         = (id, field)   => request('POST', `/api/v1/schema/${id}/fix-format`, { column_name: field, target_format: 'YYYY-MM-DD' })

// ── Field Mapping ─────────────────────────────────────────────────────────────
export const listMappings      = (ws = 'apex-capital-group') => request('GET',    `/api/v1/field-mappings?workspace_id=${ws}`)
export const createMapping     = (data)        => request('POST',   '/api/v1/field-mappings', data)
export const updateMapping     = (id, data)    => request('PUT',    `/api/v1/field-mappings/${id}`, data)
export const deleteMapping     = (id)          => request('DELETE', `/api/v1/field-mappings/${id}`)

// ── Analysis Pipeline ─────────────────────────────────────────────────────────
export const triggerAnalysis      = (uploadId, workspaceId = 'apex-capital-group') =>
  request('POST', '/api/v1/analysis', { upload_id: uploadId, workspace_id: workspaceId })
export const getAnalysis          = (id)       => request('GET', `/api/v1/analysis/${id}`)
export const getAnalysisStatus    = (id)       => request('GET', `/api/v1/analysis/${id}/status`)
export const getAnalysisByUpload  = (uploadId) => request('GET', `/api/v1/analysis/upload/${uploadId}`)

// ── Deck Generation ───────────────────────────────────────────────────────────
export async function generateDeck(analysisId) {
  const res = await fetch(`/api/v1/deck/${analysisId}`, { method: 'POST' })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`${res.status}: ${text}`)
  }
  const blob = await res.blob()
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = res.headers.get('content-disposition')?.match(/filename="(.+)"/)?.[1] ?? 'EY_Report.pptx'
  a.click()
  URL.revokeObjectURL(url)
}

// ── Health ────────────────────────────────────────────────────────────────────
export const checkHealth       = ()            => request('GET', '/health')
