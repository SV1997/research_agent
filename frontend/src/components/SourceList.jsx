import s from './SourceList.module.css'

export default function SourceList({ sources = [] }) {
  if (!sources.length) return null

  return (
    <div className={s.wrapper}>
      <div className={s.list}>
        {sources.slice(0, 10).map((src, i) => (
          <a
            key={i}
            href={src.url}
            target="_blank"
            rel="noreferrer noopener"
            className={s.item}
          >
            <span className={s.index}>{i + 1}</span>
            <div className={s.info}>
              <div className={s.title}>{src.title || 'Untitled'}</div>
              <span className={s.url}>{src.url}</span>
            </div>
            <span className={s.arrow}>↗</span>
          </a>
        ))}
      </div>
    </div>
  )
}
