import s from './ErrorBanner.module.css'

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div className={s.banner} role="alert">
      <span className={s.icon}>⚠️</span>
      <div className={s.body}>
        <strong>Something went wrong</strong>
        <p>{message}</p>
      </div>
      {onDismiss && (
        <button className={s.dismiss} onClick={onDismiss} aria-label="Dismiss error" type="button">
          ✕
        </button>
      )}
    </div>
  )
}
