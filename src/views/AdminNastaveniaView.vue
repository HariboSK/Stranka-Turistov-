<script setup>
import { reactive, ref } from 'vue'

const emit = defineEmits(['save-contact', 'export-data', 'import-data', 'clear-data'])
const contact = reactive({
  phone: '+421 1121 2221',
  email: 'info@gmail.com',
})
const importInput = ref(null)

function saveContact() {
  emit('save-contact', { ...contact })
}

function openImportPicker() {
  importInput.value?.click()
}

function importFile(event) {
  const file = event.target.files?.[0]
  if (file) emit('import-data', file)
  event.target.value = ''
}
</script>

<template>
  <div class="admin-page">
    <div class="admin-page-heading">
      <div>
        <p class="admin-eyebrow">Administrácia <span>/</span> Nastavenia</p>
        <h1>Správa <em>nastavení.</em></h1>
        <p class="admin-page-intro">Upravte kontaktné údaje a spravujte zálohu dát webu.</p>
      </div>
    </div>

    <div class="admin-settings-list">
      <section class="admin-settings-card" aria-labelledby="admin-contact-title">
        <div class="admin-settings-card-heading">
          <div>
            <p class="admin-eyebrow">Informácie na webe</p>
            <h2 id="admin-contact-title">Kontaktné údaje</h2>
          </div>
          <span class="admin-settings-mark" aria-hidden="true">01</span>
        </div>

        <form class="admin-settings-form" @submit.prevent="saveContact">
          <label class="admin-field">
            <span>Telefón</span>
            <input v-model="contact.phone" type="tel" name="phone" autocomplete="tel" />
          </label>
          <label class="admin-field">
            <span>E-mail</span>
            <input
              v-model="contact.email"
              type="email"
              name="email"
              autocomplete="email"
              required
            />
          </label>
          <button type="submit" class="admin-button admin-button-primary admin-settings-save">
            Uložiť nastavenia
          </button>
        </form>
      </section>

      <section class="admin-settings-card" aria-labelledby="admin-data-title">
        <div class="admin-settings-card-heading">
          <div>
            <p class="admin-eyebrow">Záloha a obnova</p>
            <h2 id="admin-data-title">Správa dát</h2>
          </div>
          <span class="admin-settings-mark" aria-hidden="true">02</span>
        </div>
        <p class="admin-settings-description">
          Exportujte zálohu alebo vyberte súbor s dátami na import.
        </p>
        <div class="admin-settings-actions">
          <button
            type="button"
            class="admin-button admin-button-quiet"
            @click="emit('export-data')"
          >
            Exportovať všetky dáta <span aria-hidden="true">↓</span>
          </button>
          <button type="button" class="admin-button admin-button-quiet" @click="openImportPicker">
            Importovať dáta <span aria-hidden="true">↑</span>
          </button>
          <input
            ref="importInput"
            class="admin-settings-file"
            type="file"
            accept="application/json,.json"
            @change="importFile"
          />
        </div>
      </section>

      <section
        class="admin-settings-card admin-settings-danger"
        aria-labelledby="admin-danger-title"
      >
        <div class="admin-settings-card-heading">
          <div>
            <p class="admin-eyebrow">Opatrne</p>
            <h2 id="admin-danger-title">Nebezpečná zóna</h2>
          </div>
          <span class="admin-settings-mark" aria-hidden="true">03</span>
        </div>
        <p class="admin-settings-description">
          Táto akcia môže odstrániť všetky uložené dáta. Pred pokračovaním vytvorte zálohu.
        </p>
        <button type="button" class="admin-button admin-button-danger" @click="emit('clear-data')">
          Vymazať všetky dáta
        </button>
      </section>
    </div>
  </div>
</template>
