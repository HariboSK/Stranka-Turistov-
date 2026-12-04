import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

const STORAGE_PREFIX = 'klatovski-turisti:favorites:'

function getEventId(event) {
  return `${event.date}|${event.title}`
}

function getStorageKey(email) {
  return `${STORAGE_PREFIX}${encodeURIComponent(email)}`
}

function readFavoriteIds(email) {
  const savedIds = localStorage.getItem(getStorageKey(email))
  if (!savedIds) {
    return []
  }

  let favoriteIds
  try {
    favoriteIds = JSON.parse(savedIds)
  } catch {
    throw new Error('Uložené akcie sa nepodarilo prečítať z prehliadača.')
  }

  if (!Array.isArray(favoriteIds) || !favoriteIds.every((id) => typeof id === 'string')) {
    throw new Error('Zoznam uložených akcií má neplatný formát.')
  }

  return favoriteIds
}

export const useFavoritesStore = defineStore('favorites', () => {
  const authStore = useAuthStore()
  const favoriteIds = ref([])
  const errorMessage = ref('')
  const activeEmail = ref('')

  watch(
    () => authStore.user?.email ?? '',
    (email) => {
      activeEmail.value = email.trim().toLowerCase()
      errorMessage.value = ''

      if (!activeEmail.value) {
        favoriteIds.value = []
        return
      }

      try {
        favoriteIds.value = readFavoriteIds(activeEmail.value)
      } catch (error) {
        favoriteIds.value = []
        errorMessage.value = error instanceof Error
          ? error.message
          : 'Uložené akcie sa nepodarilo načítať.'
      }
    },
    { immediate: true }
  )

  function isFavorite(event) {
    return favoriteIds.value.includes(getEventId(event))
  }

  function toggleFavorite(event) {
    if (!activeEmail.value) {
      throw new Error('Akcie si môžeš ukladať po prihlásení.')
    }

    const eventId = getEventId(event)
    const updatedIds = isFavorite(event)
      ? favoriteIds.value.filter((id) => id !== eventId)
      : [...favoriteIds.value, eventId]

    localStorage.setItem(
      getStorageKey(activeEmail.value),
      JSON.stringify(updatedIds)
    )
    favoriteIds.value = updatedIds
    errorMessage.value = ''
  }

  return { favoriteIds, errorMessage, isFavorite, toggleFavorite }
})
