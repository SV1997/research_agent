import s from './SavedResearchPanel.module.css'

export default function SavedResearchPanel({
  runs = [],
  selectedRunId,
  isLoading,
  error,
  onRefresh,
  onSelect,
  onDelete,
}) {
  return (
    <div className={s.panel}>
      <div className={s.header}>
        <div className={s.title}>Saved Research</div>
        <button className={s.refreshBtn} type="button" onClick={onRefresh} disabled={isLoading}>
          {isLoading ? 'Loading' : 'Refresh'}
        </button>
      </div>

      {error && <div className={s.error}>{error}</div>}

      {!error && !runs.length && (
        <div className={s.empty}>No saved research yet.</div>
      )}

      {runs.length > 0 && (
        <div className={s.list}>
          {runs.map((run) => (
            <div
              key={run.id}
              className={`${s.item} ${selectedRunId === run.id ? s.active : ''}`}
              onClick={() => onSelect(run.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelect(run.id)
              }}
            >
              <div className={s.itemText}>
                <span className={s.editor}>{run.editorName || 'Unknown editor'}</span>
                <span className={s.topic}>{run.topic}</span>
                <span className={s.meta}>
                  {run.status} - {formatDate(run.createdAt)}
                </span>
              </div>

              <button
                className={s.deleteBtn}
                type="button"
                aria-label={`Delete research by ${run.editorName || 'unknown editor'}`}
                disabled={isLoading}
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(run.id)
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function formatDate(value) {
  if (!value) return 'No date'
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
