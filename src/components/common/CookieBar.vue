<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { setSessionOnly } from '../../services/authService'

import { useCookieStore } from '../../stores/cookieStore'

const cookieStore = useCookieStore()
const authStore = useAuthStore()
const cookiesVisible = ref(!cookieStore.hasConsent)
const cookieSettingsOpen = ref(false)
const analyticsEnabled = ref(cookieStore.analytics)
const rememberMeEnabled = ref(cookieStore.rememberMe)
const mapyCookiesEnabled = ref(cookieStore.mapyCookies)
const saveError = ref('')

async function saveChoice({
  analytics: allowAnalytics,
  rememberMe = rememberMeEnabled.value,
  mapyCookies = mapyCookiesEnabled.value,
}) {
  saveError.value = ''

  try {
    if (!rememberMe && authStore.isAuthenticated) {
      await setSessionOnly()
    }

    cookieStore.saveConsent({
      analytics: allowAnalytics,
      rememberMe,
      mapyCookies,
    })
  } catch (error) {
    saveError.value =
      error instanceof Error ? error.message : 'Nastavenie cookies sa nepodarilo uložiť.'
    return
  }

  rememberMeEnabled.value = rememberMe
  cookiesVisible.value = false
  cookieSettingsOpen.value = false
}

function openCookieSettings() {
  cookieSettingsOpen.value = !cookieSettingsOpen.value
}

function reopenCookieSettings() {
  cookiesVisible.value = true
  cookieSettingsOpen.value = true
}

function updateMapConsent(event) {
  cookieStore.setMapyCookies(event.target.checked)
}

</script>

<template>
  <Teleport to="body">
  <button
    v-if="!cookiesVisible"
    type="button"
    class="kst-consent-trigger"
    aria-label="Otvoriť nastavenia cookies"
    title="Nastavenia cookies"
    @click="reopenCookieSettings"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 13a8.5 8.5 0 1 1-9-9 4.5 4.5 0 0 0 9 9Z" />
      <circle cx="8.5" cy="12.5" r="1" />
      <circle cx="12" cy="16" r="1" />
      <circle cx="8" cy="8.5" r="1" />
    </svg>
  </button>

  <div v-if="cookiesVisible" class="kst-consent-panel" role="dialog" aria-label="Nastavenie cookies">
    <div>
      <strong>Používame cookies</strong>
      <p>
        Nevyhnutné cookies udržujú prihlásenie. Analytické cookies a dlhodobé prihlásenie sú
        voliteľné.
      </p>
    </div>
    <div class="kst-consent-actions">
      <button type="button" class="kst-consent-button kst-consent-button-settings" @click="openCookieSettings">
        Nastaviť
      </button>
      <button
        type="button"
        class="kst-consent-button kst-consent-button-reject"
        @click="saveChoice({ analytics: false, rememberMe: false, mapyCookies: false })"
      >
        Odmietnuť
      </button>
      <button type="button" class="kst-consent-button kst-consent-button-accept" @click="saveChoice({ analytics: true, rememberMe: true, mapyCookies: true })">
        Prijať cookies
      </button>
    </div>
    <div v-if="cookieSettingsOpen" class="kst-consent-options">
      <label><input type="checkbox" checked disabled /> Nevyhnutné cookies</label>
      <label><input type="checkbox" v-model="analyticsEnabled" /> Analytické cookies</label>
      <label
        ><input type="checkbox" v-model="rememberMeEnabled" /> Zapamätať si prihlásenie na 30dní</label
      >
      <label>
        <input
          type="checkbox"
          :checked="cookieStore.mapyCookies"
          @change="updateMapConsent"
        />Cookies pre mapy
      </label>
      <button
        type="button"
        class="kst-consent-button kst-consent-button-accept"
        @click="saveChoice({ analytics: analyticsEnabled, rememberMe: rememberMeEnabled, mapyCookies: mapyCookiesEnabled })"
      >
        Uložiť nastavenia
      </button>
    </div>
    <p v-if="saveError" role="alert">{{ saveError }}</p>
  </div>
  </Teleport>
</template>
