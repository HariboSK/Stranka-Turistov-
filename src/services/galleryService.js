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

export async function createGalleryPhoto(payload) {
  const formData = new FormData()
  formData.append('collection', payload.collection ?? '')
  formData.append('year', String(payload.year ?? ''))
  formData.append('month', String(payload.month ?? ''))
  formData.append('title', payload.title ?? '')
  formData.append('description', payload.description ?? '')
  formData.append('src', payload.src ?? '')

  if (payload.imageFile) {
    formData.append('imageFile', payload.imageFile)
  }

  const response = await fetch('/api/admin/galeria', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message || 'Fotografiu sa nepodarilo uložiť.')
  }

  if (!data?.entry || !data?.photo || typeof data.photo.src !== 'string') {
    throw new Error('Server vrátil neplatnú odpoveď po uložení fotografie.')
  }

  return data
}

export async function updateGalleryPhoto(original, payload) {
  const formData = new FormData()
  formData.append('originalCollection', original.collection)
  formData.append('originalYear', String(original.year))
  formData.append('originalMonth', String(original.month))
  formData.append('originalSrc', original.src)

  formData.append('collection', payload.collection ?? '')
  formData.append('year', String(payload.year ?? ''))
  formData.append('month', String(payload.month ?? ''))
  formData.append('title', payload.title ?? '')
  formData.append('description', payload.description ?? '')
  formData.append('src', payload.src ?? '')

  if (payload.imageFile) {
    formData.append('imageFile', payload.imageFile)
  }

  const response = await fetch('/api/admin/galeria/photo', {
    method: 'PUT',
    credentials: 'include',
    body: formData,
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message || 'Fotografiu sa nepodarilo upraviť.')
  }

  return data
}

export async function deleteGalleryPhoto(photo) {
  const response = await fetch('/api/admin/galeria/photo', {
    method: 'DELETE',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      collection: photo.collection,
      year: photo.year,
      month: photo.month,
      src: photo.src,
    }),
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message || 'Fotografiu sa nepodarilo odstrániť.')
  }

  return data
}

export async function updateGalleryCollection(original, next) {
  const response = await fetch('/api/admin/galeria/collection', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      originalCollection: original.collection,
      originalYear: original.year,
      originalMonth: original.month,
      collection: next.collection,
      year: next.year,
      month: next.month,
    }),
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message || 'Kolekciu sa nepodarilo upraviť.')
  }

  return data
}

export async function deleteGalleryCollection(collectionData) {
  const response = await fetch('/api/admin/galeria/collection', {
    method: 'DELETE',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      collection: collectionData.collection,
      year: collectionData.year,
      month: collectionData.month,
    }),
  })

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message || 'Kolekciu sa nepodarilo odstrániť.')
  }

  return data
}
