<script setup>
import { onMounted, ref, watch } from 'vue'
import { fetchRoutes } from '../../services/routeService'
import { useCookieStore } from '../../stores/cookieStore'
import { useIntersectionObserver } from '../../composables/useIntersectionObserver'

const activeMaps = ref({})
const trasy = ref([])
const errorMessage = ref('')
const loading = ref(true)
const sectionElement = ref(null)
const isVisible = ref(false)

const cookieStore = useCookieStore()

watch(
  () => cookieStore.mapyCookies,
  (enabled) => {
    activeMaps.value = enabled
      ? Object.fromEntries(trasy.value.map((_, index) => [index, true]))
      : {}
  },
)

useIntersectionObserver(
  sectionElement,
  () => {
    isVisible.value = true
  },
  { rootMargin: '0px 0px 180px' },
)

onMounted(async () => {
  try {
    trasy.value = await fetchRoutes()
    if (cookieStore.mapyCookies) {
      activeMaps.value = Object.fromEntries(trasy.value.map((_, index) => [index, true]))
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Nastala chyba.'
  } finally {
    loading.value = false
  }
})

function toggleMap(index) {
  if (!cookieStore.mapyCookies) {
    cookieStore.setMapyCookies(true)
  }

  activeMaps.value[index] = !activeMaps.value[index]
}
</script>

<template>
  <section
    id="trasy"
    ref="sectionElement"
    class="routes section-pad deferred-section"
    :class="{ 'is-visible': isVisible }"
  >
    <div class="routes-list">
      <div class="section-label">04 / VYRAZ S NAMI</div>
      <h2>Trasy<br /><em>a mapy.</em></h2>

      <p v-if="loading" role="status">Načítavam trasy…</p>
      <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
      <p v-else-if="trasy.length === 0">Momentálne nie sú dostupné žiadne trasy.</p>

      <template v-else>
        <div v-for="(trasa, index) in trasy" :key="trasa.id ?? trasa.nazov" class="route-item">
          <article class="route-card">
            <span class="route-number">TRASA {{ trasa.id ?? index + 1 }}</span>
            <h3>
              {{ trasa.nazov }}<br /><em>{{ trasa.zvyraznene }}</em>
            </h3>
            <p class="routes-intro">{{ trasa.info }}</p>
            <p class="routes-description">{{ trasa.popis }}</p>
            <div class="route-facts">
              <span
                ><strong>{{ trasa.dlzka }}</strong
                >Dĺžka</span
              >
              <span
                ><strong>{{ trasa.cas }}</strong
                >Odhad</span
              >
              <span
                ><strong>{{ trasa.narocnost }}</strong
                >Náročnosť</span
              >
            </div>
            <a class="button button-dark" :href="trasa.odkazMapy" target="_blank" rel="noopener">
              Otvoriť Mapy.cz <span>↗</span>
            </a>
          </article>

          <div class="route-map">
            <div v-if="!activeMaps[index]" class="map-placeholder">
              <img
                src="/IMG/OptimalizovaneFotografie/MapyPreview.png"
                :alt="`Náhľad mapy: ${trasa.nazov}`"
                loading="lazy"
              />
              <div class="map-overlay">
                <button type="button" class="map-button" @click="toggleMap(index)">
                  📍 Zobraziť mapu trasy {{ trasa.id ?? index + 1 }}
                </button>
                <p class="map-info">Kliknutím načítate mapu a obsah Mapy.cz. a potvrdia sa cookies</p>
                <a class="map-button" :href="trasa.odkazMapy" target="_blank" rel="noopener">
                  Otvoriť mapu v Mapy.cz ↗
                </a>
              </div>
            </div>
            <iframe
              v-else
              :title="`Mapa trasy ${trasa.id ?? index + 1}: ${trasa.nazov}`"
              :src="trasa.odkazMapy"
              loading="lazy"
            ></iframe>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>
