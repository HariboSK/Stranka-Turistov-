<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AdminFotkaCard from '../components/admin/AdminFotkaCard.vue'
import AdminFotkaForm from '../components/admin/AdminFotkaForm.vue'
import { useAdminStore } from '../stores/admin'

const adminStore = useAdminStore()
const { fotky } = storeToRefs(adminStore)

const months = [
  'Január',
  'Február',
  'Marec',
  'Apríl',
  'Máj',
  'Jún',
  'Júl',
  'August',
  'September',
  'Október',
  'November',
  'December',
]

const isLoading = ref(true)
const loadError = ref('')
const formError = ref('')
const isSaving = ref(false)
const isFormOpen = ref(false)
const formKey = ref(0)
const selectedFotka = ref(null)

const deletePhotoDialog = ref(false)
const fotkaNaOdstranenie = ref(null)
const isDeletingPhoto = ref(false)
const deletePhotoError = ref('')

const deleteCollectionDialog = ref(false)
const kolekciaNaOdstranenie = ref(null)
const isDeletingCollection = ref(false)
const deleteCollectionError = ref('')

const editCollectionDialog = ref(false)
const kolekciaNaUpravu = ref(null)
const isSavingCollection = ref(false)
const editCollectionError = ref('')
const editCollectionForm = reactive({
  collection: '',
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
})

const snackbar = ref(false)
const snackbarText = ref('')

const existujuceKolekcie = computed(() => {
  const map = new Map()

  for (const fotka of fotky.value) {
    const key = `${fotka.collection.trim().toLowerCase()}|${fotka.year}|${fotka.month}`
    if (!map.has(key)) {
      map.set(key, {
        key,
        collection: fotka.collection,
        year: fotka.year,
        month: fotka.month,
        count: 1,
      })
    } else {
      map.get(key).count += 1
    }
  }

  return Array.from(map.values())
})

function zobrazSpravu(text) {
  snackbarText.value = text
  snackbar.value = true
}

function otvoritFormular() {
  selectedFotka.value = null
  formError.value = ''
  formKey.value += 1
  isFormOpen.value = true
}

async function upravitFotku(fotka) {
  selectedFotka.value = { ...fotka }
  formError.value = ''
  formKey.value += 1
  isFormOpen.value = true
  await nextTick()
  document.getElementById('admin-fotka-form')?.scrollIntoView({ behavior: 'smooth' })
}

function zavrietFormular() {
  if (isSaving.value) return
  selectedFotka.value = null
  formError.value = ''
  isFormOpen.value = false
  formKey.value += 1
}

async function ulozitFotku(payload) {
  if (isSaving.value) return

  formError.value = ''
  isSaving.value = true

  try {
    if (selectedFotka.value) {
      await adminStore.upravFotografiu(selectedFotka.value, payload)
      zobrazSpravu('Fotografia bola upravená.')
    } else {
      await adminStore.pridajFotografiu(payload)
      zobrazSpravu('Fotografia bola pridaná.')
    }

    selectedFotka.value = null
    isFormOpen.value = false
    formKey.value += 1
  } catch (error) {
    formError.value =
      error instanceof Error ? error.message : 'Fotografiu sa nepodarilo uložiť.'
  } finally {
    isSaving.value = false
  }
}

function potvrditOdstranenieFotky(fotka) {
  fotkaNaOdstranenie.value = fotka
  deletePhotoError.value = ''
  deletePhotoDialog.value = true
}

async function odstranitFotku() {
  if (!fotkaNaOdstranenie.value) return

  isDeletingPhoto.value = true
  deletePhotoError.value = ''

  try {
    const result = await adminStore.odstranFotku(fotkaNaOdstranenie.value)
    zobrazSpravu(
      result?.collectionDeleted
        ? 'Fotografia (aj prázdna kolekcia) bola odstránená.'
        : 'Fotografia bola odstránená.',
    )
    deletePhotoDialog.value = false
    fotkaNaOdstranenie.value = null
  } catch (error) {
    deletePhotoError.value =
      error instanceof Error ? error.message : 'Fotografiu sa nepodarilo odstrániť.'
  } finally {
    isDeletingPhoto.value = false
  }
}

function otvoritUpravuKolekcie(kolekcia) {
  kolekciaNaUpravu.value = kolekcia
  editCollectionForm.collection = kolekcia.collection
  editCollectionForm.year = kolekcia.year
  editCollectionForm.month = kolekcia.month
  editCollectionError.value = ''
  editCollectionDialog.value = true
}

async function ulozitUpravuKolekcie() {
  if (!kolekciaNaUpravu.value || isSavingCollection.value) return

  isSavingCollection.value = true
  editCollectionError.value = ''

  try {
    const result = await adminStore.upravKolekciu(kolekciaNaUpravu.value, {
      collection: editCollectionForm.collection,
      year: editCollectionForm.year,
      month: editCollectionForm.month,
    })
    zobrazSpravu(
      result?.merged
        ? 'Kolekcia bola zlúčená s existujúcou.'
        : 'Kolekcia bola upravená.',
    )
    editCollectionDialog.value = false
    kolekciaNaUpravu.value = null
  } catch (error) {
    editCollectionError.value =
      error instanceof Error ? error.message : 'Kolekciu sa nepodarilo upraviť.'
  } finally {
    isSavingCollection.value = false
  }
}

function potvrditOdstranenieKolekcie(kolekcia) {
  kolekciaNaOdstranenie.value = kolekcia
  deleteCollectionError.value = ''
  deleteCollectionDialog.value = true
}

async function odstranitKolekciu() {
  if (!kolekciaNaOdstranenie.value) return

  isDeletingCollection.value = true
  deleteCollectionError.value = ''

  try {
    await adminStore.odstranKolekciu(kolekciaNaOdstranenie.value)
    zobrazSpravu('Kolekcia aj jej fotografie boli odstránené.')
    deleteCollectionDialog.value = false
    kolekciaNaOdstranenie.value = null
  } catch (error) {
    deleteCollectionError.value =
      error instanceof Error ? error.message : 'Kolekciu sa nepodarilo odstrániť.'
  } finally {
    isDeletingCollection.value = false
  }
}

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
      <button type="button" class="admin-button admin-button-primary" @click="otvoritFormular">
        + Pridať fotografiu
      </button>
    </div>

    <section
      v-if="isFormOpen"
      class="admin-editor-card"
      aria-label="Formulár fotografie"
    >
      <AdminFotkaForm
        id="admin-fotka-form"
        :key="formKey"
        :initial-value="selectedFotka || {}"
        :collections="existujuceKolekcie"
        @submit="ulozitFotku"
        @cancel="zavrietFormular"
      />
      <p v-if="isSaving" class="admin-load-status mt-4" role="status">Ukladám fotografiu…</p>
      <v-alert v-if="formError" class="admin-vuetify-alert mt-4" type="error" variant="tonal">
        {{ formError }}
      </v-alert>
    </section>

    <!-- Správa kolekcií -->
    <section v-if="!loadError && !isLoading && existujuceKolekcie.length" class="admin-list-section">
      <div class="admin-list-heading">
        <div>
          <p class="admin-eyebrow">Kolekcie</p>
          <h2>
            Všetky kolekcie <span>{{ existujuceKolekcie.length }}</span>
          </h2>
        </div>
      </div>

      <div class="d-flex flex-wrap ga-3">
        <v-card
          v-for="kolekcia in existujuceKolekcie"
          :key="kolekcia.key"
          class="pa-3"
          variant="outlined"
        >
          <div class="d-flex align-center ga-3">
            <div>
              <div class="font-weight-medium">{{ kolekcia.collection }}</div>
              <div class="text-caption text-medium-emphasis">
                {{ months[kolekcia.month - 1] }} {{ kolekcia.year }} · {{ kolekcia.count }} fotiek
              </div>
            </div>
            <v-btn size="small" variant="text" @click="otvoritUpravuKolekcie(kolekcia)">
              Upraviť
            </v-btn>
            <v-btn
              color="error"
              size="small"
              variant="text"
              @click="potvrditOdstranenieKolekcie(kolekcia)"
            >
              Odstrániť
            </v-btn>
          </div>
        </v-card>
      </div>
    </section>

    <!-- Zoznam fotiek -->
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
          v-for="(fotka, index) in fotky"
          :key="`${fotka.collection}-${fotka.year}-${fotka.month}-${fotka.src}-${index}`"
          :fotka="fotka"
          @edit="upravitFotku"
          @delete="potvrditOdstranenieFotky"
        />
      </div>
      <div v-else class="admin-empty-state">
        <span class="admin-empty-icon" aria-hidden="true">▧</span>
        <div>
          <h3>Galéria zatiaľ čaká na prvú fotografiu</h3>
          <p>
            Server zatiaľ nevrátil žiadne fotografie. Pridajte prvú pomocou tlačidla vyššie.
          </p>
        </div>
        <button type="button" class="admin-text-button" @click="otvoritFormular">
          Pridať prvú fotografiu <span aria-hidden="true">↑</span>
        </button>
      </div>
    </section>

    <!-- Potvrdenie odstránenia fotky -->
    <v-dialog v-model="deletePhotoDialog" :persistent="isDeletingPhoto" max-width="480">
      <v-card class="admin-vuetify-dialog">
        <v-card-title>Odstrániť fotografiu?</v-card-title>
        <v-card-text>
          Naozaj chcete odstrániť fotografiu
          <strong>„{{ fotkaNaOdstranenie?.title || fotkaNaOdstranenie?.src }}“</strong>
          z kolekcie <strong>{{ fotkaNaOdstranenie?.collection }}</strong>?
        </v-card-text>
        <v-alert
          v-if="deletePhotoError"
          class="admin-vuetify-alert mx-6"
          type="error"
          variant="tonal"
        >
          {{ deletePhotoError }}
        </v-alert>
        <v-card-actions class="admin-dialog-actions">
          <v-spacer />
          <v-btn variant="text" :disabled="isDeletingPhoto" @click="deletePhotoDialog = false">
            Zrušiť
          </v-btn>
          <v-btn color="error" :loading="isDeletingPhoto" @click="odstranitFotku">
            Odstrániť
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Potvrdenie odstránenia kolekcie -->
    <v-dialog v-model="deleteCollectionDialog" :persistent="isDeletingCollection" max-width="500">
      <v-card class="admin-vuetify-dialog">
        <v-card-title>Odstrániť celú kolekciu?</v-card-title>
        <v-card-text>
          Naozaj chcete odstrániť kolekciu
          <strong>„{{ kolekciaNaOdstranenie?.collection }}“</strong> aj so všetkými jej
          fotografiami ({{ kolekciaNaOdstranenie?.count }})?
        </v-card-text>
        <v-alert
          v-if="deleteCollectionError"
          class="admin-vuetify-alert mx-6"
          type="error"
          variant="tonal"
        >
          {{ deleteCollectionError }}
        </v-alert>
        <v-card-actions class="admin-dialog-actions">
          <v-spacer />
          <v-btn
            variant="text"
            :disabled="isDeletingCollection"
            @click="deleteCollectionDialog = false"
          >
            Zrušiť
          </v-btn>
          <v-btn color="error" :loading="isDeletingCollection" @click="odstranitKolekciu">
            Odstrániť kolekciu
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Úprava kolekcie -->
    <v-dialog v-model="editCollectionDialog" :persistent="isSavingCollection" max-width="480">
      <v-card class="admin-vuetify-dialog">
        <v-card-title>Upraviť kolekciu</v-card-title>
        <v-card-text>
          <v-text-field
            v-model="editCollectionForm.collection"
            label="Názov kolekcie"
            variant="outlined"
            class="mb-3"
          />
          <div class="d-flex ga-3">
            <v-text-field
              v-model.number="editCollectionForm.year"
              label="Rok"
              type="number"
              min="2000"
              max="2100"
              variant="outlined"
            />
            <v-select
              v-model.number="editCollectionForm.month"
              label="Mesiac"
              :items="months.map((label, index) => ({ title: label, value: index + 1 }))"
              variant="outlined"
            />
          </div>
          <p class="text-caption text-medium-emphasis mt-1">
            Ak zadáte názov, rok a mesiac existujúcej kolekcie, fotografie sa spoja do nej.
          </p>
          <v-alert
            v-if="editCollectionError"
            class="admin-vuetify-alert mt-3"
            type="error"
            variant="tonal"
          >
            {{ editCollectionError }}
          </v-alert>
        </v-card-text>
        <v-card-actions class="admin-dialog-actions">
          <v-spacer />
          <v-btn variant="text" :disabled="isSavingCollection" @click="editCollectionDialog = false">
            Zrušiť
          </v-btn>
          <v-btn color="primary" :loading="isSavingCollection" @click="ulozitUpravuKolekcie">
            Uložiť
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" color="secondary" timeout="3500">
      {{ snackbarText }}
    </v-snackbar>
  </div>
</template>
