import { useState } from 'react'
import ConnectRepository from '../components/repositories/ConnectRepository'
import RepositoryList from '../components/repositories/RepositoryList'
import { repositories as seedRepositories } from '../data/mockData'

function Repositories() {
  const [repositories, setRepositories] = useState(seedRepositories)

  const handleConnect = ({ repoUrl, branch }) => {
    const parts = repoUrl.replace(/\/$/, '').split('/')
    const name = parts.slice(-2).join('/') || 'new/repository'

    setRepositories((prev) => [
      {
        id: crypto.randomUUID(),
        name,
        fullName: name,
        description: `Connected from ${repoUrl}`,
        status: 'pending',
        defaultBranch: branch,
        lastIndexed: 'Not indexed yet',
        indexedFiles: 0,
        language: 'Unknown',
      },
      ...prev,
    ])
  }

  return (
    <div className="space-y-6">
      <ConnectRepository onConnect={handleConnect} />
      <RepositoryList repositories={repositories} />
    </div>
  )
}

export default Repositories
