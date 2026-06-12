import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import s from './ArticleViewer.module.css'
import { copyToClipboard, wordCount } from '../utils/helpers'

export default function ArticleViewer({ content, isFinal }) {
  const [copied, setCopied] = useState(false)

  if (!content) return null

  const handleCopy = async () => {
    await copyToClipboard(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const wc = wordCount(content)

  return (
    <div className={s.container}>
      {/* Toolbar */}
      <div className={s.toolbar}>
        <span className={`${s.statusPill} ${isFinal ? s.final : s.draft}`}>
          {isFinal ? '✅ Final Article' : '📝 Draft'}
        </span>
        <span className={s.meta}>{wc.toLocaleString()} words</span>

        <div className={s.actions}>
          <button
            className={`${s.btn} ${copied ? s.copied : ''}`}
            onClick={handleCopy}
            type="button"
          >
            {copied ? '✓ Copied' : '📋 Copy'}
          </button>
        </div>
      </div>

      {/* Article content */}
      <div className={s.prose}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
