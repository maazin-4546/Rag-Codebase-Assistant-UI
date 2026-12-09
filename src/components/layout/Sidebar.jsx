import { NavLink } from 'react-router-dom'
import {
  Boxes,
  FolderGit2,
  History,
  LayoutDashboard,
  MessageSquareText,
  Search,
  Settings,
  Activity,
} from 'lucide-react'

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/repositories', label: 'Repositories', icon: FolderGit2 },
  { to: '/chat', label: 'Chat / Ask', icon: MessageSquareText },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/index-status', label: 'Index Status', icon: Activity },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function Sidebar({ onNavigate }) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-sidebar text-slate-300">
      <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Boxes className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">RAG Assistant</p> 
          <p className="text-xs text-slate-400">Codebase Intelligence</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4 position-fixed">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/30'
                  : 'text-slate-300 hover:bg-sidebar-hover hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-4 py-4">
        <div className="rounded-lg bg-sidebar-hover px-3 py-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <p className="text-xs font-medium text-white">System Status</p>
          </div>
          <p className="mt-1 text-xs text-slate-400">All systems operational</p>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
