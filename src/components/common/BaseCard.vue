<script setup>
defineProps({
  badge: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <section class="card">
    <div class="badge">{{ badge }}</div>
    <h1>{{ title }}</h1>
    <p class="lead">{{ description }}</p>
    <div class="actions">
      <slot name="actions" />
    </div>
  </section>
</template>
