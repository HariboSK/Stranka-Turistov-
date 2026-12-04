export async function sendContactMessage(payload) {
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Správu sa nepodarilo odoslať.')
  }

  return result
}
