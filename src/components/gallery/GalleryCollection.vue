<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

defineProps({
  collection: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['close'])
const closeButton = ref(null)
let previousBodyOverflow = ''

onMounted(() => {
  previousBodyOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  closeButton.value?.focus()
})

onUnmounted(() => {
  document.body.style.overflow = previousBodyOverflow
})
</script>

<template>
  <div class="collection-modal-backdrop" @click.self="emit('close')">
    <section
      class="collection-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-modal-title"
    >
      <header class="collection-modal-header">
        <div>
          <p class="section-label">FOTOGRAFICKÁ KOLEKCIA</p>
          <h2 id="collection-modal-title">{{ collection.collection }}</h2>
          <p class="collection-modal-date">
            {{ String(collection.month).padStart(2, '0') }} / {{ collection.year }}
            <span>·</span>
            {{ collection.photos.length }} fotografií
          </p>
        </div>
        <button
          ref="closeButton"
          type="button"
          class="collection-modal-close"
          aria-label="Zavrieť kolekciu"
          @click="emit('close')"
        >
          ×
        </button>
      </header>

      <div class="collection-modal-photos">
        <figure
          v-for="(photo, index) in collection.photos"
          :key="`${photo.src}-${index}`"
          class="collection-modal-photo"
        >
          <img :src="photo.src" :alt="photo.title || photo.description || collection.collection" loading="lazy"/>
          <figcaption>
            <strong v-if="photo.title">{{ photo.title }}</strong>
            <span v-if="photo.description">{{ photo.description }}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  </div>
</template>

<style scoped>
.collection-modal-backdrop {
  align-items: center;
  background: rgba(8, 8, 8, 0.82);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: clamp(12px, 3vw, 36px);
  position: fixed;
  z-index: 1000;
}

.collection-modal {
  background: var(--paper);
  border-top: 4px solid var(--sun);
  max-height: min(90vh, 960px);
  max-width: 1080px;
  overflow: auto;
  padding: clamp(20px, 4vw, 40px);
  width: 100%;
}

.collection-modal-header {
  align-items: flex-start;
  border-bottom: 1px solid var(--line);
  display: flex;
  gap: 20px;
  justify-content: space-between;
  margin-bottom: 24px;
  padding-bottom: 20px;
}

.collection-modal-header .section-label {
  margin-bottom: 10px;
}

.collection-modal-header h2 {
  color: var(--ink);
  font-size: clamp(28px, 5vw, 48px);
  letter-spacing: -0.06em;
  line-height: 1;
  margin: 0;
}

.collection-modal-date {
  color: var(--moss);
  font-size: 12px;
  margin: 12px 0 0;
}

.collection-modal-date span {
  color: var(--sun);
  margin: 0 7px;
}

.collection-modal-close {
  align-items: center;
  background: var(--ink);
  border: 1px solid var(--sun);
  color: var(--sun);
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 42px;
  font-size: 28px;
  height: 42px;
  justify-content: center;
  line-height: 1;
  padding: 0;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
  width: 42px;
}

.collection-modal-close:hover {
  background: var(--sun);
  color: var(--ink);
}

.collection-modal-photos {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
}

.collection-modal-photo {
  background: #fff;
  margin: 0;
  min-width: 0;
}

.collection-modal-photo img {
  aspect-ratio: 4 / 3;
  display: block;
  object-fit: cover;
  width: 100%;
}

.collection-modal-photo figcaption {
  display: grid;
  gap: 6px;
  padding: 13px 15px 16px;
}

.collection-modal-photo figcaption strong {
  color: var(--ink);
  font-size: 14px;
}

.collection-modal-photo figcaption span {
  color: var(--moss);
  font-size: 12px;
  line-height: 1.5;
}

@media (prefers-reduced-motion: reduce) {
  .collection-modal-close {
    transition: none;
  }
}
</style>
