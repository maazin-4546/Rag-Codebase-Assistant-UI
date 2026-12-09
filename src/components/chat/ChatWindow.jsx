import { useEffect, useRef, useState } from 'react'
import { SendHorizontal } from 'lucide-react'
import ChatMessage from './ChatMessage'
import LoadingSpinner from '../common/LoadingSpinner'

function ChatWindow({
  messages = [],
  loading = false,
  onSend,
  repositoryName,
  disabled = false,
}) {
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSubmit = (event) => {
    event.preventDefault()
    const value = input.trim()
    if (!value || loading || disabled) return
    onSend?.(value)
    setInput('')
  }

  return (
    <div className="flex h-[calc(100vh-16rem)] min-h-[520px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 py-3">
        <p className="text-sm font-medium text-slate-900">Ask about your codebase</p>
        <p className="text-xs text-slate-500">
          {repositoryName
            ? `Scoped to ${repositoryName}`
            : 'Select a repository to enable grounded answers'}
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-4">
        {messages.length === 0 && !loading ? (
          <div className="flex h-full items-center justify-center">
            <p className="max-w-sm text-center text-sm text-slate-500">
              {disabled
                ? 'Choose a registered and indexed repository first.'
                : 'Ask how a feature works, where a function lives, or how a flow is implemented.'}
            </p>
          </div>
        ) : null}
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {loading ? (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <LoadingSpinner size="sm" label="Thinking..." />
            </div>
          </div>
        ) : null}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 p-3">
        <div className="flex items-end gap-2 rounded-xl border border-slate-300 bg-white p-2 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
            placeholder={
              disabled
                ? 'Select a repository to ask a question...'
                : 'Ask a question about your code...'
            }
            className="max-h-32 min-h-[42px] flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
            disabled={loading || disabled}
          />
          <button
            type="submit"
            disabled={loading || disabled || !input.trim()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Send message"
          >
            <SendHorizontal className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChatWindow
