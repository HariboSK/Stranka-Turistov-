export async function fetchEvents() {
  const response = await fetch('/api/events')
  if (!response.ok) {
    throw new Error('Akcie sa nepodarilo načítať zo servera.')
  }

  const events = await response.json()
  if (!Array.isArray(events)) {
    throw new Error('Server vrátil neplatný zoznam akcií.')
  }

  return events.map((event) => ({
    ...event,
    image: event.image && !event.image.startsWith('/') && !/^https?:\/\//i.test(event.image)
      ? `/${event.image}`
      : event.image,
  }))
}

export async function createEvent(event) {
  const response = await fetch('/api/admin/events', {
    body: JSON.stringify(event),
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  })

  if (!response.ok) {
    const result = await response.json().catch(() => null)
    throw new Error(result?.message || 'Akciu sa nepodarilo pridať.')
  }

  return response.json()
}

export async function updateEvent(eventId, event) {
  const response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}`, {
    body: JSON.stringify(event),
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    method: 'PUT',
  })

  if (!response.ok) {
    const result = await response.json().catch(() => null)
    throw new Error(result?.message || 'Akciu sa nepodarilo upraviť.')
  }

  return response.json()
}

export async function deleteEvent(eventId) {
  const response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}`, {
    credentials: 'include',
    method: 'DELETE',
  })

  if (!response.ok) {
    const result = await response.json().catch(() => null)
    throw new Error(result?.message || 'Akciu sa nepodarilo odstrániť.')
  }
}
