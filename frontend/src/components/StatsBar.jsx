import s from './StatsBar.module.css'
import { riskColor } from '../utils/helpers'

export default function StatsBar({ final, sourcesCount, plagReport, refinedReport }) {
  if (!final) return null

  const activePlag   = refinedReport || plagReport
  const reduction    = plagReport && refinedReport
    ? Math.max(0, plagReport.overall_score - refinedReport.overall_score).toFixed(1)
    : null

  return (
    <div className={s.bar}>
      <div className={s.box}>
        <div className={s.value}>{final.word_count?.toLocaleString()}</div>
        <div className={s.label}>Words</div>
      </div>

      <div className={s.box}>
        <div className={s.value}>{sourcesCount}</div>
        <div className={s.label}>Sources</div>
      </div>

      {activePlag && (
        <div className={s.box}>
          <div className={s.value} style={{ color: riskColor(activePlag.risk_level) }}>
            {activePlag.overall_score}%
          </div>
          <div className={s.label}>Similarity</div>
          {reduction && (
            <div className={s.reduction}>↓ {reduction}% reduced</div>
          )}
        </div>
      )}

      {activePlag && (
        <div className={s.box}>
          <div className={s.value} style={{ color: riskColor(activePlag.risk_level) }}>
            {activePlag.risk_level}
          </div>
          <div className={s.label}>Risk Level</div>
        </div>
      )}
    </div>
  )
}
