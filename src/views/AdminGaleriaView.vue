<script setup>
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AdminFotkaCard from '../components/admin/AdminFotkaCard.vue'
import AdminFotkaForm from '../components/admin/AdminFotkaForm.vue'
import { useAdminStore } from '../stores/admin'

const emit = defineEmits(['save', 'cancel', 'edit', 'delete'])
const adminStore = useAdminStore()
const { fotky } = storeToRefs(adminStore)
const isLoading = ref(true)
const loadError = ref('')

onMounted(async () => {
  try {
    await adminStore.nacitajFotky()
  } catch (error) {
    loadError.value =
      error instanceof Error ? error.message : 'Fotografie sa nepodarilo načítať zo servera.'
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="admin-page">
    <div class="admin-page-heading">
      <div>
        <p class="admin-eyebrow">Obsah webu <span>/</span> Galéria</p>
        <h1>Spravovať <em>galériu.</em></h1>
        <p class="admin-page-intro">
          Pripravte fotografie a zaraďte ich do kolekcií podľa názvu a dátumu.
        </p>
      </div>
      <a class="admin-button admin-button-primary" href="#admin-fotka-form">+ Pridať fotografiu</a>
    </div>

    <section class="admin-editor-card" aria-label="Formulár na pridanie fotografie">
      <AdminFotkaForm
        id="admin-fotka-form"
        @submit="emit('save', $event)"
        @cancel="emit('cancel')"
      />
    </section>

    <section class="admin-list-section">
      <div class="admin-list-heading">
        <div>
          <p class="admin-eyebrow">Vaša knižnica</p>
          <h2>
            Fotografie <span>{{ fotky.length }}</span>
          </h2>
        </div>
        <p class="admin-list-note">Fotografie a kolekcie načítané zo servera.</p>
      </div>

      <p v-if="loadError" class="admin-load-error" role="alert">{{ loadError }}</p>
      <p v-else-if="isLoading" class="admin-load-status" role="status">Načítavam fotografie…</p>
      <div v-else-if="fotky.length" class="admin-photo-grid">
        <AdminFotkaCard
          v-for="fotka in fotky"
          :key="fotka.id || fotka.src"
          :fotka="fotka"
          @edit="emit('edit', $event)"
          @delete="emit('delete', $event)"
        />
      </div>
      <div v-else class="admin-empty-state">
        <span class="admin-empty-icon" aria-hidden="true">▧</span>
        <div>
          <h3>Galéria zatiaľ čaká na prvú fotografiu</h3>
          <p>
            Server zatiaľ nevrátil žiadne fotografie. Formulár na pridávanie je pripravený na
            doplnenie ukladania.
          </p>
        </div>
        <a href="#admin-fotka-form" class="admin-text-button"
          >Pridať prvú fotografiu <span aria-hidden="true">↑</span></a
        >
      </div>
    </section>
  </div>
</template>
