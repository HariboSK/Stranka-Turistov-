export async function fetchEvents() {
  const response = await fetch('/api/events')
  if (!response.ok) {
    throw new Error('Akcie sa nepodarilo načítať zo servera.')
  }

  const events = await response.json()
  if (!Array.isArray(events)) {
    throw new Error('Server vrátil neplatný zoznam akcií.')
  }

  return events
}
