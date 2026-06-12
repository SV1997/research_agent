import s from './AgentPipeline.module.css'

const STEPS = [
  { id: 1, icon: '🗺️', defaultLabel: 'Plan research strategy' },
  { id: 2, icon: '🌐', defaultLabel: 'Search the web' },
  { id: 3, icon: '✍️', defaultLabel: 'Synthesise content' },
  { id: 4, icon: '🔬', defaultLabel: 'Check plagiarism' },
  { id: 5, icon: '✨', defaultLabel: 'Refine & improve' },
]

export default function AgentPipeline({ steps }) {
  return (
    <div className={s.pipeline} role="list" aria-label="Agent pipeline">
      {STEPS.map((step) => {
        const info   = steps[step.id]
        const status = info?.status || 'idle'
        const label  = info?.message || step.defaultLabel

        return (
          <div
            key={step.id}
            className={`${s.step} ${s[status] || ''}`}
            role="listitem"
            aria-label={`Step ${step.id}: ${label}`}
          >
            <div className={s.iconWrap}>
              {status === 'active'  && <div className={s.spinner} />}
              {status === 'done'    && '✓'}
              {status === 'skipped' && '—'}
              {status === 'error'   && '✕'}
              {(status === 'idle')  && step.icon}
            </div>
            <div className={s.content}>
              <span className={s.label}>{label}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
