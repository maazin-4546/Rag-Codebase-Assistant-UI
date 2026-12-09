import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ChatWindow from '../components/chat/ChatWindow'
import RepositorySelector from '../components/common/RepositorySelector'
import { useRepositories } from '../context/RepositoryContext'
import { chatService } from '../services/chatService'

function Chat() {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    repositories,
    selectedRepositoryId,
    setSelectedRepositoryId,
    indexedRepositories,
  } = useRepositories()

  const paramRepo = searchParams.get('repo') || ''
  const [repositoryId, setRepositoryId] = useState(
    paramRepo || selectedRepositoryId || '',
  )
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (paramRepo) {
      setRepositoryId(paramRepo)
      setSelectedRepositoryId(paramRepo)
    } else if (!repositoryId && indexedRepositories[0]) {
      setRepositoryId(indexedRepositories[0].id)
    }
  }, [paramRepo, indexedRepositories, repositoryId, setSelectedRepositoryId])

  const repository = repositories.find((repo) => repo.id === repositoryId)

  const handleRepoChange = (id) => {
    setRepositoryId(id)
    setSelectedRepositoryId(id)
    setMessages([])
    setError(null)
    if (id) setSearchParams({ repo: id })
    else setSearchParams({})
  }

  const handleSend = async (content) => {
    if (!repositoryId) {
      setError('Select an indexed repository before asking.')
      return
    }

    const userMessage = { id: crypto.randomUUID(), role: 'user', content }
    setMessages((prev) => [...prev, userMessage])
    setLoading(true)
    setError(null)

    try {
      const data = await chatService.ask({
        repositoryId,
        question: content,
        topK: 5,
      })

      const sources = (data.sources || []).map((source) => ({
        id: source.source_id || crypto.randomUUID(),
        filePath: source.file_path,
        startLine: source.start_line,
        endLine: source.end_line,
        symbolName: source.symbol_name,
        commitSha: source.commit_sha,
      }))

      const citations = sources.map((s) => ({
        filePath: s.filePath,
        startLine: s.startLine,
        endLine: s.endLine,
      }))

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.answer || 'No answer returned.',
          citations,
          sources,
          citationValidation: data.citation_validation,
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Sorry — ${err.message || 'Failed to get an answer.'}`,
          citations: [],
          sources: [],
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-900">Repository scope</p>
          <p className="text-xs text-slate-500">
            Ask is scoped to one indexed repository per request
          </p>
        </div>
        <RepositorySelector
          value={repositoryId}
          onChange={handleRepoChange}
          requireIndexed
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 sm:w-72"
        />
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {!indexedRepositories.length ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No indexed repositories yet. Finish indexing before using Chat / Ask.
        </p>
      ) : null}

      <ChatWindow
        messages={messages}
        loading={loading}
        onSend={handleSend}
        repositoryName={repository?.name}
        disabled={!repositoryId}
      />
    </div>
  )
}

export default Chat
