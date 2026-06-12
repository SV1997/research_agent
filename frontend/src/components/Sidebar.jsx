import s from './Sidebar.module.css'
import SearchForm from './SearchForm'
import AgentPipeline from './AgentPipeline'
import SourceList from './SourceList'
import SavedResearchPanel from './SavedResearchPanel'

export default function Sidebar({
  onRun,
  isRunning,
  steps,
  sources,
  savedRuns,
  selectedRunId,
  isLoadingSaved,
  savedError,
  onRefreshSaved,
  onSelectSaved,
  onDeleteSaved,
}) {
  return (
    <aside className={s.sidebar}>
      {/* Input form */}
      <div className={s.block}>
        <SearchForm onRun={onRun} isRunning={isRunning} />
      </div>

      <div className={s.block}>
        <SavedResearchPanel
          runs={savedRuns}
          selectedRunId={selectedRunId}
          isLoading={isLoadingSaved}
          error={savedError}
          onRefresh={onRefreshSaved}
          onSelect={onSelectSaved}
          onDelete={onDeleteSaved}
        />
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
