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

export async function getCurrentUser() {
  const response = await fetch('/api/auth/me', {
    credentials: 'include'
  })

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error(`Server vrátil neplatnú odpoveď (HTTP ${response.status}).`)
  }

  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || 'Prihlásenie sa nepodarilo overiť.')
  }

  if (!result || typeof result !== 'object') {
    throw new Error('Server vrátil neplatnú odpoveď pri overovaní prihlásenia.')
  }

  if (result.authenticated === false) {
    console.info('Používateľ nie je prihlásený; údaje profilu sa nenačítali.')
    return null
  }

  if (result.authenticated !== true || !result.user) {
    throw new Error('Server vrátil neplatné údaje prihláseného používateľa.')
  }

  return result.user
}

export async function logoutUser() {
  const response = await fetch('/api/auth/logout', {
    credentials: 'include',
    method: 'POST'
  })

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error(`Server vrátil neplatnú odpoveď (HTTP ${response.status}).`)
  }

  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || 'Odhlásenie sa nepodarilo.')
  }

  return result
}

export async function setSessionOnly() {
  const response = await fetch('/api/auth/session-only', {
    credentials: 'include',
    method: 'POST'
  })

  if (response.status === 204) {
    return
  }

  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error(`Server vrátil neplatnú odpoveď (HTTP ${response.status}).`)
  }

  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || 'Prihlásenie sa nepodarilo nastaviť len na reláciu.')
  }
}
