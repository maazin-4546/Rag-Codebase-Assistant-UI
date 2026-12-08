import { Link } from 'react-router-dom'
import { MessageSquareText } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'
import { chatSessions } from '../data/mockData'

function History() {
  if (!chatSessions.length) {
    return (
      <EmptyState
        icon={MessageSquareText}
        title="No chat history yet"
        description="Conversations from Chat / Ask will appear here."
        action={
          <Link
            to="/chat"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Start chatting
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-3">
      {chatSessions.map((session) => (
        <Link
          key={session.id}
          to={`/chat?session=${session.id}`}
          className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">{session.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{session.preview}</p>
            </div>
            <p className="text-xs text-slate-400">{session.updatedAt}</p>
          </div>
          <p className="mt-3 text-xs font-medium text-brand-700">{session.repository}</p>
        </Link>
      ))}
    </div>
  )
}

export default History
