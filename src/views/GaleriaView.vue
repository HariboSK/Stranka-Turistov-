<script setup>
import { onMounted, ref } from 'vue'
import Navbar from '../components/layout/Navbar.vue'
import { fetchGalleryCollections } from '../services/galleryService'
import FooterSection from '../components/layout/FooterSection.vue'
import GalleryCard from '../components/gallery/GalleryCard.vue'

const collections = ref([])
const loading = ref(true)
const errorMessage = ref('')

onMounted(async () => {
  try {
    collections.value = await fetchGalleryCollections()
  } catch (error) {
    errorMessage.value = 'Fotografie sa nepodarilo načítať. Skúste to znova neskôr.'
    console.error('Nepodarilo sa načítať fotky z galérie.', error)
  } finally {
    loading.value = false
  }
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
        Slovensko je krajinou hôr, lesov a dolín, ktorá každoročne láka tisíce turistov.
        Klub slovenských turistov Kostrín spája ľudí, ktorí milujú prírodu, pohyb a priateľskú atmosféru.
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
          <select aria-label="Filtrovať galériu podľa roka">
            <option value="">Všetky roky</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
          </select>
        </label>
        <label class="gallery-filter-field">
          <span>Mesiac</span>
          <select aria-label="Filtrovať galériu podľa mesiaca">
            <option value="">Všetky mesiace</option>
            <option value="6">Jún</option>
            <option value="9">September</option>
            <option value="10">Október</option>
          </select>
        </label>
      </div>

      <p class="gallery-msg-info" v-if="loading">Načítavam fotografie...</p>
      <p class="gallery-msg-error" v-else-if="errorMessage">{{ errorMessage }}</p>
      <p class="gallery-msg-info" v-else-if="collections.length === 0">Galéria je prázdna.</p>
      <div class="gallery-grid" v-else>
        <GalleryCard
          v-for="collection in collections"
          :key="`${collection.collection}-${collection.year}-${collection.month}`"
          :photo="{
            src: collection.photos[0].src,
            title: collection.collection,
            description: `${collection.photos.length} fotografií`,
            year: collection.year,
            month: collection.month,
          }"
          @select="() => openPhoto(collection)"
        />
      </div>
    </section>
  </main>

  <FooterSection />
</template>

<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/galeria.css"></style>
