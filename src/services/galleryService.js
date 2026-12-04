export async function fetchGalleryPhotos() {
  const response = await fetch('/api/galeria')
  if (!response.ok) {
    throw new Error('Nepodarilo sa načítať fotografie z galérie.')
  }

  const photos = await response.json()
  if (!Array.isArray(photos)) {
    throw new Error('Server vrátil neplatné údaje galérie.')
  }

  return photos
}
