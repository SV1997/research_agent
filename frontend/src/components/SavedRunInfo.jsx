import s from './SavedRunInfo.module.css'

export default function SavedRunInfo({ run }) {
  if (!run) return null

  return (
    <div className={s.info}>
      <div>
        <div className={s.label}>Saved Editor</div>
        <div className={s.editor}>{run.editorName || 'Unknown editor'}</div>
      </div>
      <div className={s.details}>
        <span>{run.topic}</span>
        <span>{run.status}</span>
      </div>
    </div>
  )
}
