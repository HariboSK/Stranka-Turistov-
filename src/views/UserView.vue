<script setup>
import { computed, onMounted, ref } from 'vue'
import { fetchEvents } from '../services/eventService'
import { useAuthStore } from '../stores/auth'
import { useFavoritesStore } from '../stores/favorites'

const authStore = useAuthStore()
const favoritesStore = useFavoritesStore()
const events = ref([])
const loading = ref(true)
const errorMessage = ref('')
const favoriteActionError = ref('')

const favoriteEvents = computed(() =>
  events.value.filter((event) => favoritesStore.isFavorite(event))
)

async function loadEvents() {
  try {
    events.value = await fetchEvents()
  } catch (error) {
    errorMessage.value = error instanceof Error
      ? error.message
      : 'Akcie sa nepodarilo načítať.'
  } finally {
    loading.value = false
  }
}

function removeFavorite(event) {
  favoriteActionError.value = ''

  try {
    favoritesStore.toggleFavorite(event)
  } catch (error) {
    favoriteActionError.value = error instanceof Error
      ? error.message
      : 'Akciu sa nepodarilo odobrať.'
  }
}

const zobrazitHeslo = ref(false)
onMounted(loadEvents)
</script>

<template>
  <main class="user-dashboard">
    <div class="user-dashboard-layout">
      <aside class="user-sidebar">
        <RouterLink to="/" class="user-brand">
          KST <span>KOSTRÍN</span>
        </RouterLink>
        <p class="section-label">ČLENSKÁ ZÓNA</p>

        <nav class="user-section-nav" aria-label="Sekcie členskej zóny">
          <a href="#account" class="user-nav-link">
            <span>01</span>
            Moje údaje
          </a>
          <a href="#saved" class="user-nav-link">
            <span>02</span>
            Uložené akcie
          </a>
        </nav>

        <RouterLink to="/" class="user-home-link">
          <span>Späť na domov</span>
          <span aria-hidden="true">↗</span>
        </RouterLink>
      </aside>

      <div class="user-dashboard-content">
        <header class="user-dashboard-header">
          <p class="section-label">OSOBNÝ PRIESTOR</p>
          <h1>Moje <em>konto.</em></h1>
        </header>

        <section id="account" class="account-panel" aria-labelledby="account-title">
          <div class="panel-heading">
            <span aria-hidden="true">01</span>
            <h2 id="account-title">Moje údaje</h2>
          </div>

          <dl class="account-details">
            <div class="account-detail">
              <dt>Email</dt>
              <dd>{{ authStore.user?.email || 'Email nie je dostupný' }}</dd>
            </div>
            <div class="account-detail">
              <dt>Heslo</dt>
              <dd>
                <div class="password-control">
                  <input
                    class="password-value"
                    :type="zobrazitHeslo ? 'text' : 'password'"
                  />adasdasd
                  <button
                    type="button"
                    class="password-toggle"
                    :aria-label="zobrazitHeslo ? 'Skryť heslo' : 'Zobraziť heslo'"
                    :aria-pressed="zobrazitHeslo"
                    @click="zobrazitHeslo = !zobrazitHeslo"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                    >
                      <template v-if="zobrazitHeslo">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7a11.8 11.8 0 01-3 4.2" />
                        <path d="M6.2 6.2A12.6 12.6 0 002.5 12c1 2.5 4.5 7 9.5 7a10.6 10.6 0 004.1-.8" />
                      </template>
                      <template v-else>
                        <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                        <circle cx="12" cy="12" r="2.5" />
                      </template>
                    </svg>
                    <span>{{ zobrazitHeslo ? 'Skryť' : 'Zobraziť' }}</span>
                  </button>
                </div>
              </dd>
            </div>
          </dl>
        </section>

        <section id="saved" class="saved-panel" aria-labelledby="saved-title">
          <div class="panel-heading">
            <span aria-hidden="true">02</span>
            <h2 id="saved-title">Uložené <em>akcie</em></h2>
          </div>

          <p v-if="loading" class="dashboard-message" role="status">
            Načítavam uložené akcie…
          </p>
          <p v-else-if="errorMessage" class="dashboard-message dashboard-error" role="alert">
            {{ errorMessage }}
          </p>
          <p v-else-if="favoritesStore.errorMessage" class="dashboard-message dashboard-error" role="alert">
            {{ favoritesStore.errorMessage }}
          </p>
          <p v-else-if="favoriteActionError" class="dashboard-message dashboard-error" role="alert">
            {{ favoriteActionError }}
          </p>
          <p v-else-if="favoriteEvents.length === 0" class="dashboard-message">
            Zatiaľ nemáte uložené žiadne akcie.
            <RouterLink to="/akcie">Pozrieť akcie</RouterLink>
          </p>

          <div v-else class="saved-events-list">
            <article
              v-for="event in favoriteEvents"
              :key="`${event.date}-${event.title}`"
              class="saved-event"
            >
              <div>
                <p class="saved-event-date">{{ event.date }} · {{ event.month }}</p>
                <h3>{{ event.title }}</h3>
                <p>{{ event.text }}</p>
              </div>
              <button
                type="button"
                class="saved-event-remove"
                :aria-label="`Odobrať akciu ${event.title} z uložených`"
                @click="removeFavorite(event)"
              >
                <span aria-hidden="true">♥</span>
                Odobrať
              </button>
            </article>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>

<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/user.css"></style>
