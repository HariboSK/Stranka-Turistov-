<script setup>
import { ref } from 'vue'

const STORAGE_KEY = 'cookie-consent'
const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')

const cookiesVisible = ref(!saved)
const cookieSettingsOpen = ref(false)
const analyticsEnabled = ref(saved?.analytics ?? false)

function saveChoice(analytics) {
  const consent = {
    necessary: true,
    analytics,
    savedAt: new Date().toISOString()
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(consent))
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
      <p>Cookies nám pomáhajú zlepšovať fungovanie stránky a načítať mapu z Mapy.cz.</p>
    </div>
    <div class="cookies-actions">
        <button type="button" class="cookies-btn cookies-btn-settings" @click="openCookieSettings">Nastaviť</button>
        <button type="button" class="cookies-btn cookies-btn-reject" @click="saveChoice(false)">Odmietnuť</button>
        <button type="button" class="cookies-btn cookies-btn-accept" @click="saveChoice(true)">Prijať cookies</button>
    </div>
    <div v-if="cookieSettingsOpen" class="cookie-settings">
      <label><input type="checkbox" checked disabled /> Nevyhnutné cookies</label>
      <label><input type="checkbox" v-model="analyticsEnabled" /> Analytické cookies</label>
      <button type="button" class="cookies-btn cookies-btn-accept" @click="saveChoice(analyticsEnabled)">Uložiť nastavenia</button>
    
    </div>
  </div>
</template>