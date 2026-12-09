
<script setup>
import { onMounted, ref, computed } from 'vue'
import { fetchGalleryPhotos } from '../../services/galleryService'
import { useIntersectionObserver } from '../../composables/useIntersectionObserver'

const activePhoto = ref(0)
const errorMessage = ref('')
const photos = ref([])
const loading = ref(true)
const sectionElement = ref(null)
const isVisible = ref(false)

// Maximálne 5 fotografií
const visiblePhotos = computed(() => photos.value.slice(0, 5))

useIntersectionObserver(
  sectionElement,
  () => {
    isVisible.value = true
  },
  { rootMargin: '0px 0px 180px' },
)

onMounted(async () => {
  try {
    photos.value = await fetchGalleryPhotos()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Nastala chyba.'
  } finally {
    loading.value = false
  }
})

function showPhoto(direction) {
  const count = visiblePhotos.value.length
  if (count === 0) return

  activePhoto.value = (activePhoto.value + direction + count) % count
}
</script>

<template>
  <section
    id="galeria"
    ref="sectionElement"
    class="gallery-section section-pad deferred-section"
    :class="{ 'is-visible': isVisible }"
  >
    <div class="section-label">03 / Z NAŠICH CIEST</div>

    <p v-if="loading">Načítavam galériu…</p>
    <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
    <p v-else-if="visiblePhotos.length === 0">Galéria je prázdna.</p>

    <template v-else>
      <div class="gallery-heading">
        <h2>Miesta,<br /><em>ktoré zostanú.</em></h2>

        <div class="gallery-controls">
          <button
            type="button"
            aria-label="Predchádzajúca fotografia"
            @click="showPhoto(-1)"
          >
            ←
          </button>

          <span>
            {{ String(activePhoto + 1).padStart(2, '0') }} /
            {{ String(visiblePhotos.length).padStart(2, '0') }}
          </span>

          <button
            type="button"
            aria-label="Ďalšia fotografia"
            @click="showPhoto(1)"
          >
            →
          </button>
        </div>
      </div>

      <figure class="gallery-frame">
        <img
          :src="visiblePhotos[activePhoto].src"
          :alt="visiblePhotos[activePhoto].title"
          loading="lazy"
        />

        <figcaption>
          <span>{{ visiblePhotos[activePhoto].title }}</span>
          <span>KST KOSTRÍN</span>
        </figcaption>
      </figure>
    </template>

    <RouterLink class="text-link" to="/galeria">
      Pozrieť celú galériu<span>↗</span>
    </RouterLink>
  </section>
</template>
