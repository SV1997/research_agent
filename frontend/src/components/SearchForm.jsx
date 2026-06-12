import { useState } from 'react'
import s from './SearchForm.module.css'

export default function SearchForm({ onRun, isRunning }) {
  const [topic, setTopic] = useState('')

  const canRun = topic.trim() && !isRunning

  const handleRun = () => {
    if (canRun) onRun({ topic })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleRun()
  }

  return (
    <div className={s.form}>
      {/* Topic */}
      <div>
        <div className={s.sectionLabel}>Research Topic</div>
        <textarea
          className={s.topicArea}
          rows={4}
          placeholder={"e.g. Impact of quantum computing on modern cryptography\n\nPress Ctrl+Enter to run"}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isRunning}
          maxLength={400}
        />
        <div className={s.charCount}>{topic.length}/400</div>
      </div>

      {/* Submit */}
      <button className={s.runBtn} onClick={handleRun} disabled={!canRun} type="button">
        {isRunning
          ? <><div className={s.spinner} /> Researching…</>
          : <>🚀 Start Research</>
        }
      </button>
    </div>
  )
}
