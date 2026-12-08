import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ChatWindow from '../components/chat/ChatWindow'
import { repositories, sampleChatMessages } from '../data/mockData'

function Chat() {
  const [searchParams] = useSearchParams()
  const repoId = searchParams.get('repo')
  const repository = useMemo(
    () => repositories.find((repo) => repo.id === repoId),
    [repoId],
  )

  const [messages, setMessages] = useState(sampleChatMessages)
  const [loading, setLoading] = useState(false)

  const handleSend = (content) => {
    const userMessage = { id: crypto.randomUUID(), role: 'user', content }
    setMessages((prev) => [...prev, userMessage])
    setLoading(true)

    // UI-first placeholder; wire chatService.ask() when backend is ready
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content:
            'This is a UI preview response. Once the API is connected, answers will come from `POST /ask` with file citations and source snippets.',
          citations: [
            { filePath: 'example_module.py', startLine: 10, endLine: 28 },
          ],
          sources: [
            {
              id: crypto.randomUUID(),
              filePath: 'example_module.py',
              startLine: 10,
              endLine: 28,
              score: 0.89,
              snippet: 'def example(): ...',
            },
          ],
        },
      ])
      setLoading(false)
    }, 700)
  }

  return (
    <ChatWindow
      messages={messages}
      loading={loading}
      onSend={handleSend}
      repositoryName={repository?.name}
    />
  )
}

export default Chat
