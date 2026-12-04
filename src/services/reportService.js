export async function sendReport(payload) {
  const response = await fetch('/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error(
      `Server vrátil neplatnú odpoveď (HTTP ${response.status}). Skontroluj, či beží aktuálny backend.`
    )
  }

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Správu sa nepodarilo odoslať.')
  }

  return result
}
