import { useState, useCallback, useRef } from 'react'

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const apiUrl = (path) => `${API_BASE_URL}${path}`

const initialState = {
  steps: {},          // id → { status, message }
  queries: [],
  sources: [],
  draft: null,
  plagReport: null,
  refinedReport: null,
  final: null,
  error: null,
  isRunning: false,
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

  const reset = useCallback(() => setState(initialState), [])

  const abort = useCallback(() => {
    readerRef.current?.cancel()
    patch({ isRunning: false })
  }, [])

  const run = useCallback(async ({ topic }) => {
    if (!topic.trim()) return
    reset()
    patch({ isRunning: true })

    try {
      const res = await fetch(apiUrl('/api/v1/research'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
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
        buf = lines.pop() // keep incomplete last line

        let eventName = null
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventName = line.slice(7).trim()
          } else if (line.startsWith('data: ') && eventName) {
            try {
              const data = JSON.parse(line.slice(6))
              handleEvent(eventName, data, patchStep, patch)
            } catch {
              // malformed JSON — skip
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
    }
  }, [reset])

  return { state, run, reset, abort }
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
