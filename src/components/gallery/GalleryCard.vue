<script setup>
defineProps({
  photo: {
    type: Object,
    required: true,
  },
})

defineEmits(['select'])
</script>

<template>
  <button
    type="button"
    class="gallery-item"
    :aria-label="`Otvoriť fotografiu: ${photo.title}`"
    @click="$emit('select')"
  >
    <img :src="photo.src" :alt="photo.description" class="img-galeria" loading="lazy" />
    <span class="gallery-collection-tag">FOTOGRAFICKÁ KOLEKCIA</span>
    <span class="gallery-overlay">
      <span class="gallery-overlay-copy">
        <small v-if="photo.month && photo.year" class="gallery-period">
          {{ String(photo.month).padStart(2, '0') }} / {{ photo.year }}
        </small>
        <strong>{{ photo.title }}</strong>
        <small class="gallery-description">{{ photo.description }}</small>
        <span class="gallery-open">
          Otvoriť kolekciu
          <span aria-hidden="true">↗</span>
        </span>
      </span>
    </span>
  </button>
</template>