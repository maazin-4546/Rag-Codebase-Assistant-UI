import { Link } from 'react-router-dom'
import { MessageSquareText } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'

function History() {
  return (
    <EmptyState
      icon={MessageSquareText}
      title="Chat history coming soon"
      description="Session history APIs are not part of the current backend contract. Use Chat / Ask for live questions."
      action={
        <Link
          to="/chat"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Open Chat / Ask
        </Link>
      }
    />
  )
}

export default History
