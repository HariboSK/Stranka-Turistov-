<script setup>
import { onMounted, ref } from 'vue'
import { fetchEvents } from '../services/eventService'
import { fetchFavorites, removeFavorite } from '../services/favoritesService'

const favoriteEvents = ref([])
const loading = ref(true)
const loadError = ref('')
const removeError = ref('')

async function loadFavorites() {
  try {
    const [favoriteIds, events] = await Promise.all([
      fetchFavorites(),
      fetchEvents(),
    ])

    favoriteEvents.value = events.filter((event) =>
      favoriteIds.includes(event.id)
    )
  } catch (error) {
    loadError.value = error instanceof Error
      ? error.message
      : 'Obľúbené akcie sa nepodarilo načítať.'
  } finally {
    loading.value = false
  }
}

async function removeSavedEvent(eventId) {
  removeError.value = ''

  try {
    const favoriteIds = await removeFavorite(eventId)
    favoriteEvents.value = favoriteEvents.value.filter((event) =>
      favoriteIds.includes(event.id)
    )
  } catch (error) {
    removeError.value = error instanceof Error
      ? error.message
      : 'Akciu sa nepodarilo odobrať.'
  }
}

onMounted(loadFavorites)
</script>

<template>
  <section id="saved" class="saved-panel" aria-labelledby="saved-title">
    <div class="panel-heading">
      <span aria-hidden="true">02</span>
      <h2 id="saved-title">Uložené <em>akcie</em></h2>
    </div>

    <p v-if="loading" role="status">Načítavam uložené akcie…</p>
    <p v-else-if="loadError" role="alert">{{ loadError }}</p>
    <p v-else-if="favoriteEvents.length === 0" class="dashboard-message">
      Zatiaľ nemáte uložené žiadne akcie.
      <RouterLink to="/akcie">Pozrieť akcie</RouterLink>
    </p>

    <div v-else class="saved-events-list">
      <p v-if="removeError" role="alert">{{ removeError }}</p>

      <article
        v-for="event in favoriteEvents"
        :key="event.id"
        class="saved-event"
      >
        <img
          class="saved-event-image"
          :src="event.image"
          :alt="event.title"
          loading="lazy"
        />
        <div class="saved-event-content">
          <p class="saved-event-date">{{ event.date }} · {{ event.month }}</p>
          <h3>{{ event.title }}</h3>
          <p>{{ event.text }}</p>
        </div>
        <button
          type="button"
          class="saved-event-remove"
          :aria-label="`Odobrať akciu ${event.title} z uložených`"
          @click="removeSavedEvent(event.id)"
        >
          <span aria-hidden="true">♥</span>
          Odobrať
        </button>
      </article>
    </div>
  </section>
</template>
