import { useState } from 'react'
import Markdown from 'react-markdown'
import { ChevronDown, ChevronRight } from 'lucide-react'
import SourceCitation from './SourceCitation'

function ChatMessage({ message }) {
  const {
    role = 'assistant',
    content = '',
    citations = [],
    sources = [],
  } = message || {}
  const isUser = role === 'user'
  const [sourcesOpen, setSourcesOpen] = useState(true)

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[min(100%,42rem)] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
          isUser
            ? 'bg-brand-600 text-white'
            : 'border border-slate-200 bg-white text-slate-800'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <div className="prose prose-sm max-w-none prose-p:my-2 prose-pre:bg-slate-950 prose-pre:text-slate-100">
            <Markdown>{content}</Markdown>
          </div>
        )}

        {!isUser && citations.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {citations.map((citation, index) => (
              <span
                key={`${citation.filePath}-${index}`}
                className="inline-flex items-center rounded-md bg-brand-50 px-2 py-1 font-mono text-[11px] font-medium text-brand-700 ring-1 ring-brand-200"
              >
                {citation.filePath}
                {citation.startLine != null ? `:${citation.startLine}` : ''}
                {citation.endLine != null ? `-${citation.endLine}` : ''}
              </span>
            ))}
          </div>
        ) : null}

        {!isUser && sources.length > 0 ? (
          <div className="mt-3 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setSourcesOpen((open) => !open)}
              className="inline-flex items-center gap-1 text-xs font-semibold tracking-wide text-slate-500 uppercase"
            >
              {sourcesOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              Sources ({sources.length})
            </button>
            {sourcesOpen ? (
              <div className="mt-2 space-y-2">
                {sources.map((source) => (
                  <SourceCitation key={source.id || source.filePath} source={source} />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default ChatMessage
