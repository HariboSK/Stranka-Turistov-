<script setup>
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AdminAkciaForm from '../components/admin/AdminAkciaForm.vue'
import { useAdminStore } from '../stores/admin'

const adminStore = useAdminStore()
const { akcie } = storeToRefs(adminStore)
const isLoading = ref(true)
const isSaving = ref(false)
const isDeleting = ref(false)
const formDialog = ref(false)
const deleteDialog = ref(false)
const selectedAkcia = ref(null)
const akciaNaOdstranenie = ref(null)
const formError = ref('')
const loadError = ref('')
const deleteError = ref('')
const search = ref('')
const formKey = ref(0)
const snackbar = ref(false)
const snackbarText = ref('')

const headers = [
  { title: 'Akcia', key: 'title', minWidth: '240px' },
  { title: 'Kategória', key: 'category' },
  { title: 'Dátum', key: 'date' },
  { title: 'Miesto', key: 'place' },
  { title: 'Akcie', key: 'actions', sortable: false, align: 'end', width: '180px' },
]

function otvoritFormular() {
  selectedAkcia.value = null
  formError.value = ''
  formKey.value += 1
  formDialog.value = true
}

function upravitAkciu(akcia) {
  selectedAkcia.value = { ...akcia }
  formError.value = ''
  formKey.value += 1
  formDialog.value = true
}

async function ulozitAkciu(akcia) {
  formError.value = ''
  isSaving.value = true

  try {
    if (selectedAkcia.value) {
      await adminStore.upravAkciu(selectedAkcia.value.id, akcia)
      snackbarText.value = 'Akcia bola upravená.'
    } else {
      await adminStore.pridajAkciu(akcia)
      snackbarText.value = 'Akcia bola pridaná.'
    }

    formDialog.value = false
    snackbar.value = true
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Akciu sa nepodarilo uložiť.'
  } finally {
    isSaving.value = false
  }
}

function potvrditOdstranenie(akcia) {
  akciaNaOdstranenie.value = akcia
  deleteError.value = ''
  deleteDialog.value = true
}

async function odstranitAkciu() {
  if (!akciaNaOdstranenie.value) return

  isDeleting.value = true
  deleteError.value = ''

  try {
    await adminStore.odstranAkciu(akciaNaOdstranenie.value.id)
    snackbarText.value = 'Akcia bola odstránená.'
    snackbar.value = true
    deleteDialog.value = false
    akciaNaOdstranenie.value = null
  } catch (error) {
    deleteError.value = error instanceof Error ? error.message : 'Akciu sa nepodarilo odstrániť.'
  } finally {
    isDeleting.value = false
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
      <button class="admin-button admin-button-primary" @click="otvoritFormular">+ Pridať akciu</button>
    </div>

    <section class="admin-list-section">
      <div class="admin-list-heading">
        <div>
          <p class="admin-eyebrow">Prehľad obsahu</p>
          <h2>
            Všetky akcie <span>{{ akcie.length }}</span>
          </h2>
        </div>
        <p class="admin-list-note">Zoznam podujatí načítaný zo servera.</p>
      </div>

      <v-alert v-if="loadError" class="admin-vuetify-alert" type="error" variant="tonal">
        {{ loadError }}
      </v-alert>
      <template v-if="!loadError">
        <v-text-field
          v-model="search"
          class="admin-table-search"
          clearable
          hide-details
          label="Hľadať akciu"
          variant="outlined"
        />
        <v-data-table
          :headers="headers"
          :items="akcie"
          :loading="isLoading"
          :search="search"
          class="admin-events-table"
          item-value="id"
          :items-per-page="10"
          :items-per-page-options="[5, 10, 25]"
          items-per-page-text="Počet riadkov na stránku:"
          page-text="{0}–{1} z {2}"
        >
          <template #item.title="{ item }">
            <div class="d-flex align-center ga-3 py-2">
              <v-avatar class="flex-shrink-0 bg-grey-lighten-3" rounded="md" size="52">
                <v-img v-if="item.image" :src="item.image" :alt="item.title" cover />
                <v-icon v-else color="grey" icon="mdi-image-outline" />
              </v-avatar>

              <div class="d-flex flex-column">
                <span class="font-weight-medium">{{ item.title }}</span>
                <span v-if="item.subtitle" class="text-caption text-medium-emphasis">
                  {{ item.subtitle }}
                </span>
              </div>
            </div>
          </template>
          <template #item.category="{ item }">
            <v-chip color="primary" size="small" variant="tonal">
              {{ item.category || 'Akcia' }}
            </v-chip>
          </template>
          <template #item.date="{ item }">
            <span>{{ item.date || 'Bez dátumu' }}</span>
            <span v-if="item.time"> · {{ item.time }}</span>
          </template>
          <template #item.place="{ item }">
            {{ item.place || '—' }}
          </template>
          <template #item.actions="{ item }">
            <div class="admin-table-actions">
              <v-btn size="small" variant="text" @click="upravitAkciu(item)">Upraviť</v-btn>
              <v-btn
                color="error"
                size="small"
                variant="text"
                @click="potvrditOdstranenie(item)"
              >
                Odstrániť
              </v-btn>
            </div>
          </template>
          <template #no-data>
            <div class="admin-table-empty">
              {{
                search && akcie.length
                  ? 'Vyhľadávaniu nezodpovedá žiadna akcia.'
                  : 'Zatiaľ tu nie sú žiadne akcie.'
              }}
            </div>
          </template>
        </v-data-table>
      </template>
    </section>

    <v-dialog v-model="formDialog" :persistent="isSaving" max-width="900" scrollable>
      <v-card class="admin-vuetify-dialog">
        <v-card-text class="pa-0">
          <AdminAkciaForm
            :key="formKey"
            :initial-value="selectedAkcia || {}"
            :loading="isSaving"
            @cancel="formDialog = false"
            @submit="ulozitAkciu"
          />
          <v-alert
            v-if="formError"
            class="admin-vuetify-alert mx-6 mb-6"
            type="error"
            variant="tonal"
          >
            {{ formError }}
          </v-alert>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" :persistent="isDeleting" max-width="480">
      <v-card class="admin-vuetify-dialog">
        <v-card-title>Odstrániť akciu?</v-card-title>
        <v-card-text>
          Naozaj chcete odstrániť akciu
          <strong>„{{ akciaNaOdstranenie?.title }}“</strong>? Túto zmenu nebude možné vrátiť.
        </v-card-text>
        <v-alert v-if="deleteError" class="admin-vuetify-alert mx-6" type="error" variant="tonal">
          {{ deleteError }}
        </v-alert>
        <v-card-actions class="admin-dialog-actions">
          <v-spacer />
          <v-btn variant="text" :disabled="isDeleting" @click="deleteDialog = false">
            Zrušiť
          </v-btn>
          <v-btn color="error" :loading="isDeleting" @click="odstranitAkciu">Odstrániť</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" color="secondary" timeout="3500">
      {{ snackbarText }}
    </v-snackbar>
  </div>
</template>
