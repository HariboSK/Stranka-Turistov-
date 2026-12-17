export async function fetchSettings() {
  const response = await fetch('/api/settings')
  const settings = await response.json().catch(() => null)
  if (!response.ok || typeof settings?.phone !== 'string' || typeof settings?.email !== 'string') {
    throw new Error(settings?.message || 'Nastavenia sa nepodarilo načítať.')
  }
  return settings
}

export async function updateSettings(settings) {
  const response = await fetch('/api/admin/settings', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(result?.message || 'Nastavenia sa nepodarilo uložiť.')
  }
  return result
}
