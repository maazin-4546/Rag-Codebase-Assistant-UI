import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ChatWindow from '../components/chat/ChatWindow'
import RepositorySelector from '../components/common/RepositorySelector'
import { useRepositories } from '../context/RepositoryContext'
import chatService from '../services/chatService'
import { getApiErrorMessage } from '../utils/apiError'

function mapAskResponse(payload) {
  const sources = Array.isArray(payload?.sources) ? payload.sources : []

  const normalizedSources = sources.map((source, index) => ({
    id: source.chunk_id || source.id || `${source.file_path || 'src'}-${index}`,
    filePath: source.file_path || source.filePath || 'unknown',
    startLine: source.start_line ?? source.startLine,
    endLine: source.end_line ?? source.endLine,
    score: source.score,
    snippet: source.content || source.snippet || '',
    url: source.url || source.html_url || source.github_url,
  }))

  const citations = normalizedSources.map((source) => ({
    filePath: source.filePath,
    startLine: source.startLine,
    endLine: source.endLine,
  }))

  return {
    answer: payload?.answer || payload?.response || 'No answer returned.',
    sources: normalizedSources,
    citations,
  }
}

function Chat() {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    repositories,
    selectedRepositoryId,
    selectedRepository,
    setSelectedRepositoryId,
    loading: reposLoading,
  } = useRepositories()

  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const repoFromQuery = searchParams.get('repo')
    if (repoFromQuery && repoFromQuery !== selectedRepositoryId) {
      setSelectedRepositoryId(repoFromQuery)
    }
  }, [searchParams, selectedRepositoryId, setSelectedRepositoryId])

  // Reset chat when repository changes to keep answers scoped.
  useEffect(() => {
    setMessages([])
    setError('')
  }, [selectedRepositoryId])

  const handleRepositoryChange = (id) => {
    setSelectedRepositoryId(id)
    if (id) {
      setSearchParams({ repo: id })
    } else {
      setSearchParams({})
    }
  }

  const handleSend = async (content) => {
    if (!selectedRepositoryId) {
      setError('Select a repository before asking a question.')
      return
    }

    const userMessage = { id: crypto.randomUUID(), role: 'user', content }
    setMessages((prev) => [...prev, userMessage])
    setLoading(true)
    setError('')

    try {
      const payload = await chatService.ask({
        repositoryId: selectedRepositoryId,
        question: content,
        topK: 5,
      })
      const mapped = mapAskResponse(payload)
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: mapped.answer,
          citations: mapped.citations,
          sources: mapped.sources,
        },
      ])
    } catch (err) {
      const message = getApiErrorMessage(err)
      setError(message)
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `I could not answer that request.\n\n${message}`,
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
            Every ask request includes the selected repository_id.
          </p>
        </div>
        <RepositorySelector
          className="min-w-[220px]"
          repositories={repositories}
          value={selectedRepositoryId}
          onChange={handleRepositoryChange}
          disabled={reposLoading || loading}
          emptyLabel={
            reposLoading ? 'Loading repositories...' : 'Select a repository'
          }
        />
      </div>

      {error ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      ) : null}

      <ChatWindow
        messages={messages}
        loading={loading}
        onSend={handleSend}
        repositoryName={selectedRepository?.name}
        disabled={!selectedRepositoryId}
      />
    </div>
  )
}

export default Chat
