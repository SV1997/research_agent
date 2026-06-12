import s from './AppHeader.module.css'

export default function AppHeader({ isRunning }) {
  return (
    <header className={s.header}>
      <div className={s.logo}>
        <div className={s.logoMark}>🔭</div>
        <span className={s.logoText}>
          Research<span>Agent</span>
        </span>
      </div>

      <div className={s.divider} />
      <span className={s.badge}>AI-Powered</span>

      <div className={s.right}>
        <span className={s.pill}>Groq · Tavily · FastAPI</span>
        <div className={`${s.statusDot} ${isRunning ? '' : s.idle}`} title={isRunning ? 'Running' : 'Ready'} />
      </div>
    </header>
  )
}
