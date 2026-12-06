<script setup>
import { onMounted, ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { fetchEvents } from '../services/eventService'
import { fetchFavorites } from '../services/favoritesService'
import { removeFavorite } from '../services/favoritesService'
import { useRouter ,RouterLink, RouterView } from 'vue-router'

const router = useRouter()

const authStore = useAuthStore()
const favoriteEvents = ref([])
const chybaOblubene = ref('')
const logoutError = ref('')

async function odstranitAkciu(eventId) {
  chybaOblubene.value = ''

  try {
    const aktualneIds = await removeFavorite(eventId)

    favoriteEvents.value = favoriteEvents.value.filter((event) =>
      aktualneIds.includes(event.id)
    )
  } catch (error) {
    chybaOblubene.value = error instanceof Error
      ? error.message
      : 'Akciu sa nepodarilo odobrať.'
  }
}

async function logout() {
  logoutError.value = ''

  try {
    await authStore.logout()
    await router.push('/login')
  } catch (error) {
    logoutError.value = error instanceof Error ? error.message : 'Odhlásenie sa nepodarilo.'
  }
}

onMounted(async () => {
  const [favoriteIds, events] = await Promise.all([
    fetchFavorites(),
    fetchEvents(),
  ])

  favoriteEvents.value = events.filter((event) =>
    favoriteIds.includes(event.id)
  )

  console.log(favoriteEvents.value)
})
</script>

<template>
  <main class="user-dashboard">
    <div class="user-dashboard-layout">
      <aside class="user-sidebar">
        <RouterLink to="/" class="user-logo-box">
          <img src="/IMG/navbar/logo.webp" alt="Logo" class="user-logo" />
        </RouterLink>
        <RouterLink to="/" class="user-brand">
          KST <span>KOSTRÍN</span>
        </RouterLink>
        
        <p class="section-label">ČLENSKÁ ZÓNA</p>

        <nav class="user-section-nav" aria-label="Sekcie členskej zóny">
            <RouterLink :to="{ name: 'user-details' }" class="user-nav-link">
              <span>01</span>
              Moje údaje
            </RouterLink>
            <RouterLink :to="{ name: 'user-favorites' }" class="user-nav-link">
              <span>02</span>
              Uložené akcie
            </RouterLink>
        </nav>

        <div class="user-sidebar-actions">
          <RouterLink to="/" class="user-home-link">
            <span>Späť na domov</span>
            <span aria-hidden="true">↗</span>
          </RouterLink>
          <button class="user-home-link" @click="logout">Odhlásiť sa</button>
          <p v-if="logoutError" class="user-logout-error" role="alert">{{ logoutError }}</p>
        </div>
      </aside>
        <RouterView />
      
    </div>
  </main>
</template>

<style src="../assets/styles/shared.css"></style>
<style src="../assets/styles/user.css"></style>
