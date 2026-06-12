import s from './Sidebar.module.css'
import SearchForm from './SearchForm'
import AgentPipeline from './AgentPipeline'
import SourceList from './SourceList'

export default function Sidebar({ onRun, isRunning, steps, sources }) {
  return (
    <aside className={s.sidebar}>
      {/* Input form */}
      <div className={s.block}>
        <SearchForm onRun={onRun} isRunning={isRunning} />
      </div>

      {/* Agent pipeline */}
      <div className={s.block}>
        <div className={s.blockLabel}>Agent Pipeline</div>
        <AgentPipeline steps={steps} />
      </div>

      {/* Sources */}
      {sources.length > 0 && (
        <div className={s.block}>
          <div className={s.blockLabel}>
            Sources
            <span className={s.count}>{sources.length}</span>
          </div>
          <SourceList sources={sources} />
        </div>
      )}
    </aside>
  )
}
