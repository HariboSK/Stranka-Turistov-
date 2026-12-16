export async function fetchGalleryCollections() {
  const response = await fetch('/api/galeria')
  if (!response.ok) {
    throw new Error('Nepodarilo sa načítať kolekcie z galérie.')
  }

  const collections = await response.json()
  if (!Array.isArray(collections)) {
    throw new Error('Server vrátil neplatné údaje kolekcií galérie.')
  }

  for (const collection of collections) {
    if (
      !collection ||
      typeof collection.collection !== 'string' ||
      !Number.isInteger(collection.year) ||
      !Number.isInteger(collection.month) ||
      collection.month < 1 ||
      collection.month > 12 ||
      !Array.isArray(collection.photos) ||
      collection.photos.length === 0 ||
      collection.photos.some((photo) => !photo || typeof photo.src !== 'string')
    ) {
      throw new Error('Server vrátil kolekciu s neplatným formátom.')
    }
  }

  return collections
}

export async function fetchGalleryPhotos() {
  const collections = await fetchGalleryCollections()

  return collections.flatMap((collection) =>
    collection.photos.map((photo) => ({
      ...photo,
      collection: collection.collection,
      year: collection.year,
      month: collection.month,
    })),
  )
}
