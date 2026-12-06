async function requestFavorites(url, method = 'GET') {
  const response = await fetch(url, {
    method,
    credentials: 'include',
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Obľúbené akcie sa nepodarilo načítať.')
  }

  return result.favourites
}

export const fetchFavorites = () =>
  requestFavorites('/api/favorites')

export const addFavorite = (eventId) =>
  requestFavorites(`/api/favorites/${encodeURIComponent(eventId)}`, 'POST')

export const removeFavorite = (eventId) =>
  requestFavorites(`/api/favorites/${encodeURIComponent(eventId)}`, 'DELETE')