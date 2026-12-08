import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

const pageMeta = {
  '/': {
    title: 'Overview',
    subtitle: 'Monitor repositories, index health, and activity',
  },
  '/repositories': {
    title: 'Repositories',
    subtitle: 'Connect and manage GitHub codebases',
  },
  '/chat': {
    title: 'Chat / Ask',
    subtitle: 'Ask grounded questions about your code',
  },
  '/search': {
    title: 'Search',
    subtitle: 'Hybrid search across indexed repositories',
  },
  '/index-status': {
    title: 'Index Status',
    subtitle: 'Track indexing freshness and progress',
  },
  '/history': {
    title: 'History',
    subtitle: 'Review previous chat sessions',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Configure API and workspace preferences',
  },
}

function MainLayout() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const meta = pageMeta[pathname] || { title: 'RAG Assistant' }

  return (
    <div className="flex min-h-screen bg-surface">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/50"
            aria-label="Close navigation overlay"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-64 shadow-xl">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout
