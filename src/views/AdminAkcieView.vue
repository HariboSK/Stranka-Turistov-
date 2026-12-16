<script setup>
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AdminAkciaCard from '../components/admin/AdminAkciaCard.vue'
import AdminAkciaForm from '../components/admin/AdminAkciaForm.vue'
import { useAdminStore } from '../stores/admin'

const emit = defineEmits(['save', 'cancel', 'edit', 'delete'])
const adminStore = useAdminStore()
const { akcie } = storeToRefs(adminStore)
const isLoading = ref(true)
const loadError = ref('')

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
      <a class="admin-button admin-button-primary" href="#admin-akcia-form">+ Pridať akciu</a>
    </div>

    <section class="admin-editor-card" aria-label="Formulár na pridanie akcie">
      <AdminAkciaForm
        id="admin-akcia-form"
        @submit="emit('save', $event)"
        @cancel="emit('cancel')"
      />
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
      <p v-else-if="isLoading" class="admin-load-status" role="status">Načítavam akcie…</p>
      <div v-else-if="akcie.length" class="admin-record-grid">
        <AdminAkciaCard
          v-for="akcia in akcie"
          :key="akcia.id"
          :akcia="akcia"
          @edit="emit('edit', $event)"
          @delete="emit('delete', $event)"
        />
      </div>
      <div v-else class="admin-empty-state">
        <span class="admin-empty-icon" aria-hidden="true">↗</span>
        <div>
          <h3>Zatiaľ tu nie sú žiadne akcie</h3>
          <p>
            Server zatiaľ nevrátil žiadne akcie. Formulár na pridávanie je pripravený na doplnenie
            ukladania.
          </p>
        </div>
        <a href="#admin-akcia-form" class="admin-text-button"
          >Pridať prvú akciu <span aria-hidden="true">↑</span></a
        >
      </div>
    </section>
  </div>
</template>
