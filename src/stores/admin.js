import { defineStore } from 'pinia'
import { ref } from 'vue'
import { fetchEvents } from '../services/eventService'
import { fetchGalleryPhotos } from '../services/galleryService'

export const useAdminStore = defineStore('admin', () => {
  const akcie = ref([])
  const fotky = ref([])

  async function nacitajAkcie() {
    akcie.value = await fetchEvents()
  }

  async function nacitajFotky() {
    fotky.value = await fetchGalleryPhotos()
  }

  return {
    akcie,
    fotky,
    nacitajAkcie,
    nacitajFotky,
  }
})
