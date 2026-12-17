<script setup>
import 'vuetify/styles'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const logoutError = ref('')

async function logout() {
  logoutError.value = ''

  try {
    await authStore.logout()
    await router.push('/login')
  } catch (error) {
    logoutError.value = error instanceof Error ? error.message : 'Odhlásenie sa nepodarilo.'
  }
}
</script>

<template>
  <v-app class="admin-vuetify-app">
    <div class="admin-panel">
      <header class="admin-header">
        <div class="admin-header-content">
          <img src="/IMG/navbar/logo.webp" alt="Logo" class="admin-logo" />
          <h1>Admin Panel - Klátovskí turisti</h1>
          <div class="admin-header-actions">
            <RouterLink to="/" class="btn-home">Domov</RouterLink>
            <button id="logout-btn" type="button" class="btn-logout" @click="logout">
              Odhlásiť sa
            </button>
          </div>
        </div>
        <p v-if="logoutError" class="admin-logout-error" role="alert">{{ logoutError }}</p>
      </header>

      <nav class="admin-nav" aria-label="Administrácia">
        <RouterLink :to="{ name: 'admin-akcie' }" class="tab-btn">Spravovať Akcie</RouterLink>
        <RouterLink :to="{ name: 'admin-galeria' }" class="tab-btn">Spravovať Fotky</RouterLink>
        <RouterLink :to="{ name: 'admin-nastavenia' }" class="tab-btn">Nastavenia</RouterLink>
      </nav>

      <main class="admin-content">
        <RouterView />
      </main>
    </div>
  </v-app>
</template>

<style src="../assets/styles/shared.css"></style>
<style src="../assets/styles/admin.css"></style>
