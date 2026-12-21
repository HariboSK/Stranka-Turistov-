import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'cookie-consent'

function readConsent() {
  try {
    const savedConsent = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!savedConsent || typeof savedConsent !== 'object') {
      return null
    }

    return {
      necessary: true,
      analytics: savedConsent.analytics === true,
      rememberMe: savedConsent.rememberMe === true,
      mapyCookies: savedConsent.mapyCookies === true,
      savedAt: typeof savedConsent.savedAt === 'string' ? savedConsent.savedAt : '',
    }
  } catch {
    return null
  }
}

export const useCookieStore = defineStore('cookie', () => {
  const consent = ref(readConsent())
  const hasConsent = computed(() => consent.value !== null)
  const analytics = computed(() => consent.value?.analytics ?? false)
  const rememberMe = computed(() => consent.value?.rememberMe ?? false)
  const mapyCookies = computed(() => consent.value?.mapyCookies ?? false)
  function saveConsent({ analytics: allowAnalytics, rememberMe: allowRememberMe, mapyCookies: allowMapyCookies }) {
    const newConsent = {
      necessary: true,
      analytics: allowAnalytics === true,
      rememberMe: allowRememberMe === true,
      mapyCookies: allowMapyCookies === true,
      savedAt: new Date().toISOString(),
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(newConsent))
    consent.value = newConsent
  }

  function setMapyCookies(enabled) {
    saveConsent({
      analytics: analytics.value,
      rememberMe: rememberMe.value,
      mapyCookies: enabled === true,
    })
  }

  return {
    consent,
    hasConsent,
    analytics,
    rememberMe,
    mapyCookies,
    saveConsent,
    setMapyCookies,
  }
})
