<script setup>
const props = defineProps({
  akcia: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['edit', 'delete'])
</script>

<template>
  <article class="admin-record-card">
    <div class="admin-record-image">
      <img
        v-if="props.akcia.image"
        :src="props.akcia.image"
        :alt="props.akcia.title"
        loading="lazy"
      />
      <span v-else aria-hidden="true">↗</span>
      <span class="admin-record-tag">{{ props.akcia.category || 'Akcia' }}</span>
    </div>
    <div class="admin-record-body">
      <p class="admin-record-meta">
        {{ props.akcia.date || 'Bez dátumu' }}
        <span v-if="props.akcia.time"> · {{ props.akcia.time }}</span>
      </p>
      <h3>{{ props.akcia.title }}</h3>
      <p v-if="props.akcia.place" class="admin-record-detail">{{ props.akcia.place }}</p>
      <p v-if="props.akcia.text" class="admin-record-description">{{ props.akcia.text }}</p>
      <div class="admin-record-actions">
        <button type="button" class="admin-text-button" @click="emit('edit', props.akcia)">
          Upraviť <span aria-hidden="true">↗</span>
        </button>
        <button
          type="button"
          class="admin-text-button admin-text-button-danger"
          @click="emit('delete', props.akcia)"
        >
          Odstrániť
        </button>
      </div>
    </div>
  </article>
</template>
