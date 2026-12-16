<script setup>
defineProps({
  fotka: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['edit', 'delete'])
</script>

<template>
  <article class="admin-photo-card">
    <div class="admin-photo-image">
      <img
        v-if="fotka.src"
        :src="fotka.src"
        :alt="fotka.title || fotka.description || ''"
        loading="lazy"
      />
      <span v-else aria-hidden="true">▧</span>
      <span class="admin-photo-period" v-if="fotka.month && fotka.year">
        {{ String(fotka.month).padStart(2, '0') }} / {{ fotka.year }}
      </span>
    </div>
    <div class="admin-photo-body">
      <p class="admin-record-meta">{{ fotka.collection || 'Bez kolekcie' }}</p>
      <h3>{{ fotka.title }}</h3>
      <p v-if="fotka.description" class="admin-record-description">{{ fotka.description }}</p>
      <div class="admin-record-actions">
        <button type="button" class="admin-text-button" @click="emit('edit', fotka)">
          Upraviť <span aria-hidden="true">↗</span>
        </button>
        <button
          type="button"
          class="admin-text-button admin-text-button-danger"
          @click="emit('delete', fotka)"
        >
          Odstrániť
        </button>
      </div>
    </div>
  </article>
</template>
