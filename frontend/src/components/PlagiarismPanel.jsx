import PlagiarismCard from './PlagiarismCard'
import s from './PlagiarismPanel.module.css'

export default function PlagiarismPanel({ plagReport, refinedReport }) {
  if (!plagReport && !refinedReport) return null

  const showComparison = plagReport && refinedReport

  return (
    <div className={s.section}>
      <div className={s.heading}>
        <span>🔬</span>
        {showComparison ? 'Plagiarism: Before vs After Refinement' : 'Plagiarism Analysis'}
      </div>

      {showComparison ? (
        <div className={s.comparison}>
          <PlagiarismCard report={plagReport}    title="Draft — Before Refinement" />
          <PlagiarismCard report={refinedReport} title="Final — After Refinement" />
        </div>
      ) : (
        <div className={s.single}>
          <PlagiarismCard
            report={plagReport || refinedReport}
            title="Plagiarism Analysis"
          />
        </div>
      )}
    </div>
  )
}
