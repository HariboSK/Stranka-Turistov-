import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createEvent, deleteEvent, fetchEvents, updateEvent } from '../services/eventService'
import {
  createGalleryPhoto,
  deleteGalleryCollection,
  deleteGalleryPhoto,
  fetchGalleryPhotos,
  updateGalleryCollection,
  updateGalleryPhoto,
} from '../services/galleryService'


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

  async function upravAkciu(eventId, akcia) {
    const aktualizovanaAkcia = await updateEvent(eventId, akcia)
    const index = akcie.value.findIndex((item) => item.id === eventId)
    if (index !== -1) {
      akcie.value[index] = aktualizovanaAkcia
    }
  }

  async function nacitajFotky() {
    fotky.value = await fetchGalleryPhotos()
  }

  async function pridajFotografiu(payload) {
    const data = await createGalleryPhoto(payload)
    const novaFotka = {
      ...data.photo,
      collectionId: data.entry.id,
      collection: data.entry.collection,
      year: data.entry.year,
      month: data.entry.month,
    }

    fotky.value.push(novaFotka)
    return novaFotka
  }

  async function upravFotografiu(original, payload) {
  const result = await updateGalleryPhoto(original, payload)
  await nacitajFotky()
  return result
}

async function odstranFotku(fotka) {
  const result = await deleteGalleryPhoto(fotka)
  await nacitajFotky()
  return result
}

async function upravKolekciu(original, next) {
  const result = await updateGalleryCollection(original, next)
  await nacitajFotky()
  return result
}

async function odstranKolekciu(kolekcia) {
  const result = await deleteGalleryCollection(kolekcia)
  await nacitajFotky()
  return result
}


  return {
    akcie,
    fotky,
    nacitajAkcie,
    odstranAkciu,
    pridajAkciu,
    upravAkciu,
    nacitajFotky,
    pridajFotografiu,
    upravFotografiu,
    odstranFotku,
    upravKolekciu,
    odstranKolekciu,
  }
})
