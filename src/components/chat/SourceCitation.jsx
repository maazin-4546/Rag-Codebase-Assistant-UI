import { FileCode2 } from 'lucide-react'

function SourceCitation({ source, onClick }) {
  const { filePath = 'unknown', startLine, endLine, score } = source || {}
  const lineRange =
    startLine != null && endLine != null
      ? `:${startLine}-${endLine}`
      : startLine != null
        ? `:${startLine}`
        : ''

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition hover:border-brand-300 hover:bg-brand-50"
    >
      <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-xs font-medium text-slate-800">
          {filePath}
          {lineRange}
        </p>
        {score != null ? (
          <p className="mt-0.5 text-[11px] text-slate-500">
            Relevance {Number(score).toFixed(2)}
          </p>
        ) : null}
      </div>
    </button>
  )
}

export default SourceCitation
