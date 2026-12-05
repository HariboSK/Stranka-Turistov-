<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { setSessionOnly } from '../../services/authService'

const STORAGE_KEY = 'cookie-consent'
const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')

const authStore = useAuthStore()
const cookiesVisible = ref(!saved)
const cookieSettingsOpen = ref(false)
const analyticsEnabled = ref(saved?.analytics ?? false)
const rememberMeEnabled = ref(saved?.rememberMe ?? false)
const saveError = ref('')

async function saveChoice(analytics, rememberMe = rememberMeEnabled.value) {
  saveError.value = ''

  if (!rememberMe && authStore.isAuthenticated) {
    try {
      await setSessionOnly()
    } catch (error) {
      saveError.value = error instanceof Error
        ? error.message
        : 'Nastavenie cookies sa nepodarilo uložiť.'
      return
    }
  }

  const consent = {
    necessary: true,
    analytics,
    rememberMe,
    savedAt: new Date().toISOString()
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(consent))
  rememberMeEnabled.value = rememberMe
  window.dispatchEvent(new CustomEvent('cookie-consent-updated', { detail: consent }))
  cookiesVisible.value = false
  cookieSettingsOpen.value = false
}

function openCookieSettings() {
  cookieSettingsOpen.value = true
}
</script>


<template>
 <div v-if="cookiesVisible" class="cookies-bar" role="dialog" aria-label="Nastavenie cookies">
    <div>
      <strong>Používame cookies</strong>
      <p>Nevyhnutné cookies udržujú prihlásenie. Analytické cookies a dlhodobé prihlásenie sú voliteľné.</p>
    </div>
    <div class="cookies-actions">
        <button type="button" class="cookies-btn cookies-btn-settings" @click="openCookieSettings">Nastaviť</button>
        <button type="button" class="cookies-btn cookies-btn-reject" @click="saveChoice(false, false)">Odmietnuť</button>
        <button type="button" class="cookies-btn cookies-btn-accept" @click="saveChoice(true, true)">Prijať cookies</button>
    </div>
    <div v-if="cookieSettingsOpen" class="cookie-settings">
      <label><input type="checkbox" checked disabled /> Nevyhnutné cookies</label>
      <label><input type="checkbox" v-model="analyticsEnabled" /> Analytické cookies</label>
      <label><input type="checkbox" v-model="rememberMeEnabled" /> Zapamätať si prihlásenie na 30 dní</label>
      <button type="button" class="cookies-btn cookies-btn-accept" @click="saveChoice(analyticsEnabled, rememberMeEnabled)">Uložiť nastavenia</button>
    </div>
    <p v-if="saveError" role="alert">{{ saveError }}</p>
  </div>
</template>