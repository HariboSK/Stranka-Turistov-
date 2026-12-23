<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import EventCard from './EventCard.vue'
import { fetchEvents } from '../../services/eventService'
import { useIntersectionObserver } from '../../composables/useIntersectionObserver'

const currentTime = ref(new Date())
const events = ref([])
const loading = ref(true)
const errorMessage = ref('')
const sectionElement = ref(null)
const isVisible = ref(false)

useIntersectionObserver(
  sectionElement,
  () => {
    isVisible.value = true
  },
  { rootMargin: '0px 0px 180px' },
)

// Prevedie dátum a čas akcie z API na JavaScriptový dátum.
function getEventDate(event) {
  const [day, month, year] = event.date.split('.').map(Number)
  const [hours = 0, minutes = 0] = (event.time || '00:00').split(':').map(Number)

  return new Date(year, month - 1, day, hours, minutes)
}

// Zoberie budúce akcie a zoradí ich od najbližšej.
const futureEvents = computed(() => {
  return events.value
    .filter((event) => getEventDate(event) > currentTime.value)
    .sort((first, second) => getEventDate(first) - getEventDate(second))
})

// Prvá v zoradenom zozname je najbližšia akcia.
const upcomingEvent = computed(() => futureEvents.value[0] ?? null)

// Vypočíta, koľko času zostáva do najbližšej akcie.
const countdown = computed(() => {
  if (!upcomingEvent.value) {
    return null
  }

  const millisecondsLeft = getEventDate(upcomingEvent.value).getTime() - currentTime.value.getTime()
  const totalSeconds = Math.max(0, Math.floor(millisecondsLeft / 1000))

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
})

const formattedCountdownTime = computed(() => {
  if (!countdown.value) {
    return ''
  }

  const hours = String(countdown.value.hours).padStart(2, '0')
  const minutes = String(countdown.value.minutes).padStart(2, '0')
  const seconds = String(countdown.value.seconds).padStart(2, '0')

  return `${hours} : ${minutes} : ${seconds}`
})

// Načítanie akcií z backendu
async function loadEvents() {
  try {
    events.value = await fetchEvents()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Akcie sa nepodarilo načítať.'
  } finally {
    loading.value = false
  }
}

// Aktualizácia času každú sekundu
let timer

onMounted(() => {
  loadEvents()

  timer = window.setInterval(() => {
    currentTime.value = new Date()
  }, 1000)
})

// Vyčistenie časovača pri opustení komponentu
onUnmounted(() => {
  if (timer !== undefined) {
    window.clearInterval(timer)
  }
})
</script>

<template>
  <section
    id="akcie"
    ref="sectionElement"
    class="events section-pad deferred-section"
    :class="{ 'is-visible': isVisible }"
  >
    <div class="section-heading">
      <div class="section-label">02 / V KALENDÁRI</div>
      <h2>Čo nás čaká najbližšie</h2>
    </div>

    <p v-if="loading" role="status">Načítavam akcie…</p>

    <p v-else-if="errorMessage" role="alert">
      {{ errorMessage }}
    </p>

    <p v-else-if="!upcomingEvent">Momentálne nie sú naplánované žiadne ďalšie akcie.</p>

    <article v-if="upcomingEvent && countdown" class="featured-event">
      <div class="featured-date">
        <strong>{{ upcomingEvent.date.split('.')[0] }}</strong>

        <span>
          {{ upcomingEvent.month }}<br />
          {{ upcomingEvent.date.split('.')[2] }}
        </span>
      </div>

      <div class="featured-info">
        <p class="eyebrow">NAJBLIŽŠIA AKCIA</p>

        <h3>{{ upcomingEvent.title }}</h3>

        <p>{{ upcomingEvent.text }}</p>

        <div class="event-meta">
          <span>◷ {{ upcomingEvent.time }}</span>
          <span>⌖ {{ upcomingEvent.place }}</span>
          <span>{{ upcomingEvent.entry }}</span>
        </div>

        <div v-if="upcomingEvent.bring" class="event-bring">
          <strong>ČO SI DONIESŤ</strong>
          <span>{{ upcomingEvent.bring }}</span>
        </div>
      </div>

      <img
        class="featured-image"
        :src="upcomingEvent.image"
        :alt="upcomingEvent.title"
        loading="lazy"
      />

      <div class="countdown">
        <span>DO VÝLETU</span>

        <strong>{{ countdown.days }}</strong>
        <small>DNÍ</small>

        <b>
          {{ formattedCountdownTime }}
        </b>
      </div>
    </article>
    <div class="section-heading-secondary">
      <h2>Ďalšie akcie</h2>
    </div>

    <div class="event-list">
      <EventCard
        v-for="event in futureEvents"
        :key="`${event.date}-${event.title}`"
        :event="event"
      />
    </div>
  </section>
</template>
