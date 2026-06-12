import s from './PlagiarismCard.module.css'
import { riskColor, riskBg } from '../utils/helpers'

function ScoreRing({ score, risk }) {
  const r    = 26
  const cx   = 34
  const cy   = 34
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(score, 100) / 100) * circ
  const color  = riskColor(risk)

  return (
    <svg className={s.ring} viewBox="0 0 68 68" aria-hidden="true">
      {/* Track */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border-subtle)" strokeWidth="6" />
      {/* Progress */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      {/* Label */}
      <text
        x={cx} y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fill={color}
        fontSize="10.5"
        fontWeight="700"
        fontFamily="'IBM Plex Mono', monospace"
      >
        {score}%
      </text>
    </svg>
  )
}

export default function PlagiarismCard({ report, title }) {
  if (!report) return null

  const color = riskColor(report.risk_level)
  const bg    = riskBg(report.risk_level)

  return (
    <div className={s.card}>
      <div className={s.cardHead}>
        <ScoreRing score={report.overall_score} risk={report.risk_level} />
        <div className={s.meta}>
          <h4>{title}</h4>
          <p>
            {report.flagged_count} of {report.total_sentences} sentences flagged
          </p>
          <span
            className={s.badge}
            style={{ background: bg, color, border: `1px solid ${color}` }}
          >
            {report.risk_level} Risk
          </span>
        </div>
      </div>

      <div className={s.body}>
        {report.flagged_sentences?.length > 0 ? (
          <>
            <div className={s.subLabel}>Flagged Sentences</div>
            <div className={s.flaggedList}>
              {report.flagged_sentences.map((f, i) => (
                <div key={i} className={s.flaggedItem}>
                  <div className={s.flaggedSentence}>"{f.sentence}…"</div>
                  <div className={s.flaggedMeta}>
                    {f.similarity}% similar · {f.matched_source}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className={s.empty}>✓ No sentences flagged for similarity</div>
        )}
      </div>
    </div>
  )
}
