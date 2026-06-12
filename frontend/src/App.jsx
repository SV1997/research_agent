import s from './App.module.css'
import { useResearchAgent } from './hooks/useResearchAgent'

import AppHeader       from './components/AppHeader'
import Sidebar         from './components/Sidebar'
import WelcomeScreen   from './components/WelcomeScreen'
import ErrorBanner     from './components/ErrorBanner'
import QueryChips      from './components/QueryChips'
import StatsBar        from './components/StatsBar'
import PlagiarismPanel from './components/PlagiarismPanel'
import ArticleViewer   from './components/ArticleViewer'

export default function App() {
  const { state, run, reset } = useResearchAgent()

  const {
    isRunning,
    steps,
    queries,
    sources,
    draft,
    plagReport,
    refinedReport,
    final,
    error,
  } = state

  const articleContent = final?.content || draft
  const hasOutput      = !!(articleContent || error || queries.length)

  return (
    <div className={s.app}>
      <AppHeader isRunning={isRunning} />

      <div className={s.body}>
        <Sidebar
          onRun={run}
          isRunning={isRunning}
          steps={steps}
          sources={sources}
        />

        <main className={s.main}>
          {/* Error */}
          <ErrorBanner
            message={error}
            onDismiss={() => reset()}
          />

          {/* Empty state */}
          {!hasOutput && !isRunning && <WelcomeScreen />}

          {/* Queries */}
          <QueryChips queries={queries} />

          {/* Stats summary */}
          <StatsBar
            final={final}
            sourcesCount={sources.length}
            plagReport={plagReport}
            refinedReport={refinedReport}
          />

          {/* Plagiarism comparison */}
          <PlagiarismPanel
            plagReport={plagReport}
            refinedReport={refinedReport}
          />

          {/* Article */}
          <ArticleViewer
            content={articleContent}
            isFinal={!!final}
          />
        </main>
      </div>
    </div>
  )
}
