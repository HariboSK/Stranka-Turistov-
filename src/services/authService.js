async function sendAuthRequest(endpoint, credentials, fallbackMessage) {
  const response = await fetch(endpoint, {
    body: JSON.stringify(credentials),
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    method: 'POST'
  })

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error(`Server vrátil neplatnú odpoveď (HTTP ${response.status}).`)
  }

  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || fallbackMessage)
  }

  return result
}

export function loginUser(credentials) {
  return sendAuthRequest(
    '/api/auth/login',
    credentials,
    'Prihlásenie sa nepodarilo.'
  )
}

export function registerUser(credentials) {
  return sendAuthRequest(
    '/api/auth/register',
    credentials,
    'Registrácia sa nepodarila.'
  )
}
