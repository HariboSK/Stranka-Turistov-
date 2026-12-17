<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AdminAkciaCard from '../components/admin/AdminAkciaCard.vue'
import AdminAkciaForm from '../components/admin/AdminAkciaForm.vue'
import { useAdminStore } from '../stores/admin'

const emit = defineEmits(['edit', 'delete'])
const adminStore = useAdminStore()
const { akcie } = storeToRefs(adminStore)
const isLoading = ref(true)
const loadError = ref('')
const deleteError = ref('')
const pridatError = ref('')

const jevidiet = ref(false)

async function otvoritFormular() {
  jevidiet.value = true
  await nextTick()
  document
    .getElementById('admin-akcia-form')
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function zrusitUpravu() {
  jevidiet.value = false
}

async function ulozitAkciu(akcia) {
  pridatError.value = ''
  try {
    await adminStore.pridajAkciu(akcia)
    jevidiet.value = false
  } catch (error) {
    pridatError.value = error instanceof Error ? error.message : 'Akciu sa nepodarilo pridať.'
  }
}

async function odstranitAkciu(akcia) {
  if (!window.confirm(`Naozaj chcete odstrániť akciu „${akcia.title}“?`)) return

  deleteError.value = ''
  try {
    await adminStore.odstranAkciu(akcia.id)
  } catch (error) {
    deleteError.value = error instanceof Error ? error.message : 'Akciu sa nepodarilo odstrániť.'
  }
}

onMounted(async () => {
  try {
    await adminStore.nacitajAkcie()
  } catch (error) {
    loadError.value =
      error instanceof Error ? error.message : 'Akcie sa nepodarilo načítať zo servera.'
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="admin-page">
    <div class="admin-page-heading">
      <div>
        <p class="admin-eyebrow">Obsah webu <span>/</span> Akcie</p>
        <h1>Spravovať <em>akcie.</em></h1>
        <p class="admin-page-intro">
          Vytvorte podujatie, doplňte praktické informácie a pripravte ho na zverejnenie.
        </p>
      </div>
      <a
        class="admin-button admin-button-primary"
        href="#admin-akcia-form"
        @click.prevent="otvoritFormular"
        >+ Pridať akciu</a
      >
    </div>

    <section class="admin-editor-card" aria-label="Formulár na pridanie akcie" v-if="jevidiet">
      <AdminAkciaForm id="admin-akcia-form" @submit="ulozitAkciu" @cancel="zrusitUpravu" />
      <p v-if="pridatError" class="admin-load-error" role="alert">{{ pridatError }}</p>
    </section>

    <section class="admin-list-section">
      <div class="admin-list-heading">
        <div>
          <p class="admin-eyebrow">Prehľad obsahu</p>
          <h2>
            Všetky akcie <span>{{ adminStore.akcie.length }}</span>
          </h2>
        </div>
        <p class="admin-list-note">Zoznam podujatí načítaný zo servera.</p>
      </div>

      <p v-if="loadError" class="admin-load-error" role="alert">{{ loadError }}</p>
      <p v-if="deleteError" class="admin-load-error" role="alert">{{ deleteError }}</p>
      <div v-if="!loadError">
        <p v-if="isLoading" class="admin-load-status" role="status">Načítavam akcie…</p>
        <div v-else-if="akcie.length" class="admin-record-grid">
          <AdminAkciaCard
            v-for="akcia in akcie"
            :key="akcia.id"
            :akcia="akcia"
            @edit="emit('edit', $event)"
            @delete="odstranitAkciu"
          />
        </div>
        <div v-else class="admin-empty-state">
          <span class="admin-empty-icon" aria-hidden="true">↗</span>
          <div>
            <h3>Zatiaľ tu nie sú žiadne akcie</h3>
            <p>Pridajte prvú akciu a zobrazte ju na stránke.</p>
          </div>
          <a href="#admin-akcia-form" class="admin-text-button" @click.prevent="otvoritFormular"
            >Pridať prvú akciu <span aria-hidden="true">↑</span></a
          >
        </div>
      </div>
    </section>
  </div>
</template>
