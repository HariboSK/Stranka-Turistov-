<script setup>
defineProps({
  event: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <div class="event-details">
    <span v-if="event.place">⌖ {{ event.place }}</span>
    <span v-if="event.time">◷ {{ event.time }}</span>
    <span v-if="event.entry">{{ event.entry }}</span>
  </div>
  <small v-if="event.meeting || event.route || event.bring" class="event-extra-details">
    <span v-if="event.meeting"><strong>Stretnutie</strong>{{ event.meeting }}</span>
    <span v-if="event.route"><strong>Trasa</strong>{{ event.route }}</span>
    <span v-if="event.bring"><strong>Čo si priniesť</strong>{{ event.bring }}</span>
  </small>
</template>
