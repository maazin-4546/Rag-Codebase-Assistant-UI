import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import { RepositoryProvider } from './context/RepositoryContext'
import Dashboard from './pages/Dashboard'
import Repositories from './pages/Repositories'
import Chat from './pages/Chat'
import Search from './pages/Search'
import IndexStatus from './pages/IndexStatus'
import History from './pages/History'
import Settings from './pages/Settings'

function App() {
  return (
    <BrowserRouter>
      <RepositoryProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/repositories" element={<Repositories />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/search" element={<Search />} />
            <Route path="/index-status" element={<IndexStatus />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </RepositoryProvider>
    </BrowserRouter>
  )
}

export default App
