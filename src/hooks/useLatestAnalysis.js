/**
 * useLatestAnalysis.js
 *
 * Custom hook that finds the latest completed upload for the workspace,
 * triggers an analysis if one doesn't exist yet, and returns the analysis
 * result once completed.
 *
 * Polling: while the analysis is PENDING or RUNNING, the hook polls
 * GET /analysis/{id}/status every 2.5 seconds until COMPLETED or FAILED.
 *
 * Usage:
 *   const { analysis, pipelineSteps, loading, error } = useLatestAnalysis()
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import * as api from '../services/api'

const WORKSPACE = 'apex-capital-group'
const POLL_MS   = 2500

export default function useLatestAnalysis() {
  const [analysis,      setAnalysis]      = useState(null)
  const [pipelineSteps, setPipelineSteps] = useState([])
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState(null)

  const pollRef    = useRef(null)
  const analysisId = useRef(null)

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const startPolling = useCallback((id) => {
    stopPolling()
    pollRef.current = setInterval(async () => {
      try {
        const status = await api.getAnalysisStatus(id)
        setPipelineSteps(status.pipeline_steps || [])

        if (status.status === 'COMPLETED' || status.status === 'FAILED') {
          stopPolling()
          // Fetch the full analysis result
          const full = await api.getAnalysis(id)
          setAnalysis(full)
          setLoading(false)
        }
      } catch (err) {
        stopPolling()
        setError(err.message)
        setLoading(false)
      }
    }, POLL_MS)
  }, [stopPolling])

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        // 1. Get latest completed upload
        const data    = await api.listUploads(WORKSPACE)
        const uploads = (data.items || []).filter(u => u.status === 'COMPLETED')

        if (!uploads.length) {
          if (!cancelled) { setLoading(false); setError('No uploads found. Please upload a file first.') }
          return
        }

        const latestUpload = uploads[0]

        // 2. Check if analysis already exists
        let existingAnalysis = null
        try {
          existingAnalysis = await api.getAnalysisByUpload(latestUpload.id)
        } catch (_) {
          // 404 — no analysis yet, will trigger below
        }

        if (existingAnalysis && existingAnalysis.status === 'COMPLETED') {
          if (!cancelled) {
            setAnalysis(existingAnalysis)
            setPipelineSteps(existingAnalysis.pipeline_steps || [])
            setLoading(false)
          }
          return
        }

        // 3. If analysis is running/pending, start polling it
        if (existingAnalysis && (existingAnalysis.status === 'RUNNING' || existingAnalysis.status === 'PENDING')) {
          analysisId.current = existingAnalysis.id
          setPipelineSteps(existingAnalysis.pipeline_steps || [])
          if (!cancelled) startPolling(existingAnalysis.id)
          return
        }

        // 4. Trigger a new analysis
        const triggered = await api.triggerAnalysis(latestUpload.id, WORKSPACE)
        if (!cancelled) {
          analysisId.current = triggered.id
          setPipelineSteps(triggered.pipeline_steps || [])
          startPolling(triggered.id)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
          setLoading(false)
        }
      }
    }

    init()

    return () => {
      cancelled = true
      stopPolling()
    }
  }, [startPolling, stopPolling])

  return { analysis, pipelineSteps, loading, error }
}
