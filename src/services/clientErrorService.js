export async function sendClientError(payload) {
  const response = await fetch('/api/client-error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`Chybu sa nepodarilo zaznamenať (HTTP ${response.status}).`)
  }
}