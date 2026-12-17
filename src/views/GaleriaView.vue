<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import Navbar from '../components/layout/Navbar.vue'
import { fetchGalleryCollections } from '../services/galleryService'
import FooterSection from '../components/layout/FooterSection.vue'
import GalleryCard from '../components/gallery/GalleryCard.vue'
import GalleryCollection from '../components/gallery/GalleryCollection.vue'

const collections = ref([])
const selectedCollection = ref(null)
const selectedYear = ref('')
const selectedMonth = ref('')
const loading = ref(true)
const errorMessage = ref('')
const monthNames = [
  'Január',
  'Február',
  'Marec',
  'Apríl',
  'Máj',
  'Jún',
  'Júl',
  'August',
  'September',
  'Október',
  'November',
  'December',
]
const availableYears = computed(() =>
  [...new Set(collections.value.map((collection) => collection.year))].sort((a, b) => b - a),
)
const availableMonths = computed(() =>
  [...new Set(collections.value.map((collection) => collection.month))].sort((a, b) => a - b),
)
const filteredCollections = computed(() =>
  collections.value.filter((collection) => {
    const matchesYear = !selectedYear.value || String(collection.year) === selectedYear.value
    const matchesMonth = !selectedMonth.value || String(collection.month) === selectedMonth.value

    return matchesYear && matchesMonth
  }),
)

function handleEscape(event) {
  if (event.key === 'Escape') {
    selectedCollection.value = null
  }
}

onMounted(async () => {
  window.addEventListener('keydown', handleEscape)

  try {
    collections.value = await fetchGalleryCollections()
  } catch (error) {
    errorMessage.value = 'Fotografie sa nepodarilo načítať. Skúste to znova neskôr.'
    console.error('Nepodarilo sa načítať fotky z galérie.', error)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <Navbar />

  <main>
    <section class="banner-section">
      <div class="banner-image">
        <img src="/IMG/galeria_hero-optimized.webp" alt="Horská krajina" class="hero-img" />
        <div class="banner-text">
          <h1>GALÉRIA</h1>
        </div>
      </div>
    </section>

    <section class="description-section">
      <div class="description-box">
        Slovensko je krajinou hôr, lesov a dolín, ktorá každoročne láka tisíce turistov. Klub
        slovenských turistov Kostrín spája ľudí, ktorí milujú prírodu, pohyb a priateľskú atmosféru.
      </div>
    </section>

    <section class="gallery-page-section">
      <div class="nadpis-akcie">
        <p class="section-label">02 / Z NAŠICH VÝPRAV</p>
        <h2>Momenty z<br /><em>chodníka.</em></h2>
      </div>

      <div class="gallery-filter-bar">
        <div class="gallery-filter-heading">
          <span class="section-label">ARCHÍV VÝPRAV</span>
          <p>Vyber si obdobie</p>
        </div>
        <label class="gallery-filter-field">
          <span>Rok</span>
          <select v-model="selectedYear" aria-label="Filtrovať galériu podľa roka">
            <option value="">Všetky roky</option>
            <option v-for="year in availableYears" :key="year" :value="String(year)">
              {{ year }}
            </option>
          </select>
        </label>
        <label class="gallery-filter-field">
          <span>Mesiac</span>
          <select v-model="selectedMonth" aria-label="Filtrovať galériu podľa mesiaca">
            <option value="">Všetky mesiace</option>
            <option v-for="month in availableMonths" :key="month" :value="String(month)">
              {{ monthNames[month - 1] }}
            </option>
          </select>
        </label>
      </div>

      <p class="gallery-msg-info" v-if="loading">Načítavam fotografie...</p>
      <p class="gallery-msg-error" v-else-if="errorMessage">{{ errorMessage }}</p>
      <p class="gallery-msg-info" v-else-if="collections.length === 0">Galéria je prázdna.</p>
      <p class="gallery-msg-info" v-else-if="filteredCollections.length === 0">
        Pre zvolené obdobie sa nenašli žiadne kolekcie.
      </p>
      <div class="gallery-grid" v-else>
        <GalleryCard
          v-for="collection in filteredCollections"
          :key="`${collection.collection}-${collection.year}-${collection.month}`"
          :photo="{
            src: collection.photos[0].src,
            title: collection.collection,
            description: `${collection.photos.length} fotografií`,
            year: collection.year,
            month: collection.month,
          }"
          @select="selectedCollection = collection"
        />
      </div>
    </section>
  </main>

  <GalleryCollection
    v-if="selectedCollection"
    :collection="selectedCollection"
    @close="selectedCollection = null"
  />

  <FooterSection />
</template>

<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/galeria.css"></style>
