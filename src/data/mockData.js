export const dashboardStats = {
  repositories: 3,
  indexedFiles: 12458,
  lastIndexed: '2 min ago',
  totalChunks: 58342,
}

export const repositories = [
  {
    id: '1',
    name: 'acme/auth-service',
    fullName: 'acme/auth-service',
    description: 'Authentication and authorization microservice',
    status: 'up_to_date',
    defaultBranch: 'main',
    lastIndexed: '2 min ago',
    indexedFiles: 842,
    language: 'Python',
  },
  {
    id: '2',
    name: 'acme/web-app',
    fullName: 'acme/web-app',
    description: 'Customer-facing React application',
    status: 'behind',
    defaultBranch: 'develop',
    lastIndexed: '1 hour ago',
    indexedFiles: 3210,
    language: 'TypeScript',
  },
  {
    id: '3',
    name: 'acme/payments-api',
    fullName: 'acme/payments-api',
    description: 'Payment processing and billing APIs',
    status: 'indexing',
    defaultBranch: 'main',
    lastIndexed: 'Just now',
    indexedFiles: 1180,
    language: 'Go',
  },
]

export const indexJobs = [
  {
    id: '1',
    repository: 'acme/auth-service',
    status: 'up_to_date',
    lastIndexed: '2 min ago',
    indexedFiles: 842,
    totalChunks: 4120,
    progress: 100,
  },
  {
    id: '2',
    repository: 'acme/web-app',
    status: 'behind',
    lastIndexed: '1 hour ago',
    indexedFiles: 3210,
    totalChunks: 15840,
    progress: 100,
  },
  {
    id: '3',
    repository: 'acme/payments-api',
    status: 'indexing',
    lastIndexed: 'Just now',
    indexedFiles: 1180,
    totalChunks: 6200,
    progress: 64,
  },
]

export const chatSessions = [
  {
    id: 's1',
    title: 'How does JWT refresh work?',
    repository: 'acme/auth-service',
    updatedAt: 'Today, 10:24 AM',
    preview: 'Explain the refresh token rotation flow...',
  },
  {
    id: 's2',
    title: 'Payment webhook retries',
    repository: 'acme/payments-api',
    updatedAt: 'Yesterday, 4:12 PM',
    preview: 'Where do we retry failed Stripe webhooks?',
  },
  {
    id: 's3',
    title: 'Route guards in web-app',
    repository: 'acme/web-app',
    updatedAt: 'Mon, 2:05 PM',
    preview: 'Show protected route implementation...',
  },
]

export const sampleChatMessages = [
  {
    id: 'm1',
    role: 'user',
    content: 'How does user authentication work in this codebase?',
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      'Authentication is handled by a JWT-based flow in the auth service. Here is the high-level path:\n\n1. The client posts credentials to `/auth/login`.\n2. `AuthController` validates the user and issues access + refresh tokens.\n3. Protected routes verify the Bearer token via middleware.\n4. Refresh tokens are rotated through `/auth/refresh`.',
    citations: [
      { filePath: 'auth_controller.py', startLine: 42, endLine: 88 },
      { filePath: 'middleware/jwt_guard.py', startLine: 15, endLine: 47 },
      { filePath: 'services/token_service.py', startLine: 20, endLine: 61 },
    ],
    sources: [
      {
        id: 'src1',
        filePath: 'auth_controller.py',
        startLine: 42,
        endLine: 88,
        score: 0.94,
        snippet: 'def login(credentials): ...',
      },
      {
        id: 'src2',
        filePath: 'middleware/jwt_guard.py',
        startLine: 15,
        endLine: 47,
        score: 0.91,
        snippet: 'def verify_bearer_token(request): ...',
      },
    ],
  },
]

export const searchResults = [
  {
    id: 'r1',
    filePath: 'src/auth/auth_controller.py',
    repository: 'acme/auth-service',
    type: 'code',
    snippet:
      'def login(request):\n    user = authenticate(request.email, request.password)\n    tokens = issue_tokens(user)\n    return TokenResponse(tokens)',
    score: 0.96,
  },
  {
    id: 'r2',
    filePath: 'src/middleware/jwt_guard.py',
    repository: 'acme/auth-service',
    type: 'code',
    snippet:
      'def require_auth(handler):\n    token = extract_bearer(request.headers)\n    payload = verify_jwt(token)\n    request.user = payload.sub',
    score: 0.91,
  },
  {
    id: 'r3',
    filePath: 'docs/auth-flow.md',
    repository: 'acme/auth-service',
    type: 'docs',
    snippet:
      '## Refresh token rotation\nRefresh tokens are single-use. On each refresh, the previous token is revoked.',
    score: 0.84,
  },
]
