<script setup>
import { computed, ref } from 'vue'
import EventDetails from './EventDetails.vue'
import { useAuthStore } from '../../stores/auth'
import { useFavoritesStore } from '../../stores/favorites'

const props = defineProps({
  event: {
    type: Object,
    required: true,
  },
})

const authStore = useAuthStore()
const favoritesStore = useFavoritesStore()
const isFavorite = computed(() => favoritesStore.isFavorite(props.event))
const favoriteError = ref('')

function toggleFavorite() {
  favoriteError.value = ''

  try {
    favoritesStore.toggleFavorite(props.event)
  } catch (error) {
    favoriteError.value = error instanceof Error
      ? error.message
      : 'Akciu sa nepodarilo uložiť.'
  }
}
</script>

<template>
  <article class="event-row">
    <img :src="event.image" :alt="event.title" loading="lazy" />
    <div class="event-row-content">
      <time>{{ event.date }} · {{ event.month }}</time>
      <button
        type="button"
        class="favorite-button"
        :class="{ 'is-favorite': isFavorite }"
        :disabled="!authStore.user?.email"
        :aria-pressed="isFavorite"
        :aria-label="isFavorite ? `Odobrať ${event.title} z uložených` : `Uložiť ${event.title}`"
        :title="authStore.user?.email ? '' : 'Prihláste sa, aby ste si mohli uložiť akciu.'"
        @click.stop="toggleFavorite"
      >
        <span aria-hidden="true">{{ isFavorite ? '♥' : '♡' }}</span>
        {{ isFavorite ? 'Uložené' : 'Uložiť akciu' }}
      </button>
      <span class="event-category">{{ event.category }}</span>
      <h3>{{ event.title }}</h3>
      <p>{{ event.text }}</p>
      <EventDetails :event="event" />
      <p v-if="favoriteError" class="favorite-error" role="alert">
        {{ favoriteError }}
      </p>
    </div>
    <div class="event-row-actions">
      <RouterLink to="/trasy">Pozrieť trasu ↗</RouterLink>
      <RouterLink to="/kontakt">Kontakt k akcii ↗</RouterLink>
      <a
        v-if="event.sourceUrl && event.sourceUrl !== '#'"
        class="source-button"
        :href="event.sourceUrl"
        target="_blank"
        rel="noopener"
      >
        Zdroj fotky: {{ event.source || 'odkaz' }} ↗
      </a>
      <span v-else-if="event.source">Zdroj fotky: {{ event.source }}</span>
    </div>
  </article>
</template>

<style scoped>
.event-row-content {
  position: relative;
}

.favorite-button {
  align-items: center;
  background:
    linear-gradient(var(--sun), var(--sun)) left center / 0 100% no-repeat,
    var(--forest);
  border: 1px solid var(--forest);
  color: var(--sun);
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  gap: 7px;
  padding: 8px 11px;
  position: absolute;
  right: 24px;
  top: 18px;
  transition:
    background-size 0.3s ease,
    color 0.3s ease;
}

.favorite-button:hover:not(:disabled),
.favorite-button.is-favorite {
  background-size:
    100% 100%,
    auto;
  color: var(--ink);
}

.favorite-button:focus-visible {
  outline: 2px solid var(--sun);
  outline-offset: 3px;
}

.favorite-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.favorite-error {
  color: var(--ink) !important;
  font-size: 12px !important;
  margin-top: 12px !important;
}

@media (max-width: 760px) {
  .favorite-button {
    right: 14px;
    top: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .favorite-button {
    transition: none;
  }
}
</style>
