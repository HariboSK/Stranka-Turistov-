export async function fetchRoutes() {
  const response = await fetch('/api/trasy')
  if (!response.ok) {
    throw new Error('Nepodarilo sa načítať trasy.')
  }

  const routes = await response.json()
  if (!Array.isArray(routes)) {
    throw new Error('Server vrátil neplatné údaje trás.')
  }

  return routes
}
