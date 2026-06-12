import s from './QueryChips.module.css'

export default function QueryChips({ queries = [] }) {
  if (!queries.length) return null

  return (
    <div className={s.wrapper}>
      <div className={s.header}>
        <span>🗺️</span>
        <span className={s.eyebrow}>Search Queries ({queries.length})</span>
      </div>
      <div className={s.chips}>
        {queries.map((q, i) => (
          <span key={i} className={s.chip}>{q}</span>
        ))}
      </div>
    </div>
  )
}
