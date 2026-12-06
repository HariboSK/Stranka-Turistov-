<script setup>
import { onMounted,computed, ref } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { fetchFavorites,addFavorite, removeFavorite } from '../../services/favoritesService'
import EventDetails from './EventDetails.vue'

const props = defineProps({
  event: {
    type: Object,
    required: true,
  },
})

const favoriteIds = ref([])
const authStore = useAuthStore()
const isFavorite = computed(() =>
  favoriteIds.value.includes(props.event.id)
)
const favoriteError = ref('')
const jePrihlaseny = computed(() => authStore.isAuthenticated)

async function toggleFavorite() {
  favoriteError.value = ''

  try {
    favoriteIds.value = isFavorite.value
      ? await removeFavorite(props.event.id)
      : await addFavorite(props.event.id)
      
  } catch (error) {
    favoriteError.value = error instanceof Error
      ? error.message
      : 'Nepodarilo sa uložiť akciu. Skúste to znova.'
  }
}

onMounted(async () => {
  if (!authStore.isAuthenticated) return

  try {
    favoriteIds.value = await fetchFavorites()
  } catch (error) {
    favoriteError.value = error instanceof Error
      ? error.message
      : 'Obľúbené akcie sa nepodarilo načítať.'
  }
})
</script>

<template>
  <article class="event-row">
    <img :src="event.image" :alt="event.title" loading="lazy" />
    <div class="event-row-content">
      <time>{{ event.date }} · {{ event.month }}</time>
      <div
        class="tooltip"
        :class="{ 'is-disabled': !jePrihlaseny }"
      >
        <span v-if="!jePrihlaseny" class="tooltiptext">
          Prihláste sa, aby ste mohli uložiť akciu.
        </span>
          <button
            type="button"
            class="favorite-button"
            :disabled="!jePrihlaseny"
            :aria-pressed="isFavorite"
            :aria-label="isFavorite
              ? `Odobrať ${event.title} z obľúbených`
              : `Pridať ${event.title} do obľúbených`"
            @click="toggleFavorite"
          >{{ isFavorite? '★ Uložené' : '☆ Uložiť' }}
          </button>

        <p v-if="favoriteError" class="favorite-error" role="alert">{{ favoriteError }}</p>
      </div>
      <span class="event-category">{{ event.category }}</span>
      <h3>{{ event.title }}</h3>
      <p>{{ event.text }}</p>
      <EventDetails :event="event" />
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

.tooltip {
  display: inline-block;
  position: absolute;
  right: 24px;
  top: 18px;
}

.tooltip.is-disabled {
  cursor: not-allowed;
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
  font-size: 15px;
  font-weight: 700;
  gap: 7px;
  padding: 8px 11px;
  position: relative;
  transition:
    background-size 0.3s ease,
    color 0.3s ease;
}

.favorite-button span{
  font-size: 20px;
}

.favorite-button:hover {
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
  pointer-events: none;
  opacity: 0.6;
}

.tooltiptext {
  display: flex;
  visibility: hidden;
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  padding: 5px;
  width: 200px;
  border-radius: 5px;
  font-size: 15px;
  font-weight: bold;
  background-color: var(--paper);
  color: var(--forest);
}

.tooltip:hover .tooltiptext {
  visibility: visible;
}

@media (max-width: 760px) {
  .tooltip {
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
