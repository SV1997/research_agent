import { useState, useCallback, useRef } from 'react'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const apiUrl = (path) => `${API_BASE_URL}${path}`

const initialState = {
  steps: {},
  queries: [],
  sources: [],
  draft: null,
  plagReport: null,
  refinedReport: null,
  final: null,
  savedRuns: [],
  selectedRun: null,
  error: null,
  savedError: null,
  isRunning: false,
  isLoadingSaved: false,
}

export function useResearchAgent() {
  const [state, setState] = useState(initialState)
  const readerRef = useRef(null)

  const patch = (partial) =>
    setState((prev) => ({ ...prev, ...partial }))

  const patchStep = (id, status, message) =>
    setState((prev) => ({
      ...prev,
      steps: { ...prev.steps, [id]: { status, message } },
    }))

  const reset = useCallback(() => {
    setState((prev) => ({
      ...initialState,
      savedRuns: prev.savedRuns,
    }))
  }, [])

  const abort = useCallback(() => {
    readerRef.current?.cancel()
    patch({ isRunning: false })
  }, [])

  const refreshSaved = useCallback(async () => {
    patch({ isLoadingSaved: true, savedError: null })

    try {
      const res = await fetch(apiUrl('/api/v1/research-runs?limit=30'))
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Unable to load saved research' }))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }

      const savedRuns = await res.json()
      patch({ savedRuns })
    } catch (e) {
      patch({ savedError: e.message })
    } finally {
      patch({ isLoadingSaved: false })
    }
  }, [])

  const loadSavedRun = useCallback(async (runId) => {
    if (!runId) return
    patch({ isLoadingSaved: true, savedError: null })

    try {
      const res = await fetch(apiUrl(`/api/v1/research-runs/${runId}`))
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Unable to load saved research' }))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }

      const run = await res.json()
      patch({
        steps: {},
        queries: run.queries || [],
        sources: run.sources || [],
        draft: run.draft || null,
        plagReport: run.plagiarismReport || null,
        refinedReport: run.refinedReport || null,
        final: run.finalContent
          ? {
              content: run.finalContent,
              word_count: run.wordCount,
              docx_path: run.docxPath,
              research_id: run.id,
            }
          : null,
        selectedRun: run,
        error: run.error || null,
      })
    } catch (e) {
      patch({ savedError: e.message })
    } finally {
      patch({ isLoadingSaved: false })
    }
  }, [])

  const deleteSavedRun = useCallback(async (runId) => {
    if (!runId) return
    patch({ isLoadingSaved: true, savedError: null })

    try {
      const res = await fetch(apiUrl(`/api/v1/research-runs/${runId}`), {
        method: 'DELETE',
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Unable to delete saved research' }))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }

      setState((prev) => {
        const wasSelected = prev.selectedRun?.id === runId
        return {
          ...prev,
          savedRuns: prev.savedRuns.filter((run) => run.id !== runId),
          selectedRun: wasSelected ? null : prev.selectedRun,
          queries: wasSelected ? [] : prev.queries,
          sources: wasSelected ? [] : prev.sources,
          draft: wasSelected ? null : prev.draft,
          plagReport: wasSelected ? null : prev.plagReport,
          refinedReport: wasSelected ? null : prev.refinedReport,
          final: wasSelected ? null : prev.final,
          error: wasSelected ? null : prev.error,
        }
      })
    } catch (e) {
      patch({ savedError: e.message })
    } finally {
      patch({ isLoadingSaved: false })
    }
  }, [])

  const run = useCallback(async ({ editorName, topic }) => {
    if (!editorName.trim() || !topic.trim()) return
    reset()
    patch({ isRunning: true, selectedRun: null })

    try {
      const res = await fetch(apiUrl('/api/v1/research'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          editor_name: editorName,
          topic,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Unknown server error' }))
        throw new Error(err.detail || `HTTP ${res.status}`)
      }

      const reader = res.body.getReader()
      readerRef.current = reader
      const decoder = new TextDecoder()
      let buf = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buf += decoder.decode(value, { stream: true })

        const lines = buf.split('\n')
        buf = lines.pop()

        let eventName = null
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventName = line.slice(7).trim()
          } else if (line.startsWith('data: ') && eventName) {
            try {
              const data = JSON.parse(line.slice(6))
              handleEvent(eventName, data, patchStep, patch)
            } catch {
              // Ignore malformed stream chunks.
            }
            eventName = null
          }
        }
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        patch({ error: e.message })
      }
    } finally {
      patch({ isRunning: false })
      refreshSaved()
    }
  }, [refreshSaved, reset])

  return { state, run, reset, abort, refreshSaved, loadSavedRun, deleteSavedRun }
}

function handleEvent(event, data, patchStep, patch) {
  switch (event) {
    case 'step':
      patchStep(data.id, data.status, data.message)
      break
    case 'queries':
      patch({ queries: data.queries })
      break
    case 'sources':
      patch({ sources: data.sources })
      break
    case 'draft':
      patch({ draft: data.content })
      break
    case 'plagiarism':
      patch({ plagReport: data })
      break
    case 'refined_plagiarism':
      patch({ refinedReport: data })
      break
    case 'final':
      patch({ final: data })
      break
    case 'error':
      patch({ error: data.message })
      break
    default:
      break
  }
}
