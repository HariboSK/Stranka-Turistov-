import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createEvent, deleteEvent, fetchEvents } from '../services/eventService'
import { fetchGalleryPhotos } from '../services/galleryService'

export const useAdminStore = defineStore('admin', () => {
  const akcie = ref([])
  const fotky = ref([])

  async function nacitajAkcie() {
    akcie.value = await fetchEvents()
  }

  async function odstranAkciu(eventId) {
    await deleteEvent(eventId)
    akcie.value = akcie.value.filter((akcia) => akcia.id !== eventId)
  }

  async function pridajAkciu(akcia) {
    const novaAkcia = await createEvent(akcia)
    akcie.value.push(novaAkcia)
  }

  async function nacitajFotky() {
    fotky.value = await fetchGalleryPhotos()
  }

  return {
    akcie,
    fotky,
    nacitajAkcie,
    odstranAkciu,
    pridajAkciu,
    nacitajFotky,
  }
})
