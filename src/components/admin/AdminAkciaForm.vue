<script setup>
import { reactive, ref } from 'vue'

const props = defineProps({
  initialValue: {
    type: Object,
    default: () => ({}),
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['submit', 'cancel'])

function toDateInput(value) {
  if (typeof value !== 'string') return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value

  const match = value.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/)
  return match ? `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}` : ''
}

const formRef = ref(null)
const requiredRule = (value) => Boolean(String(value ?? '').trim()) || 'Toto pole je povinné.'

const form = reactive({
  title: '',
  category: '',
  date: '',
  time: '',
  place: '',
  meeting: '',
  route: '',
  entry: '',
  text: '',
  bring: '',
  image: '',
  source: '',
  sourceUrl: '',
  ...props.initialValue,
  date: toDateInput(props.initialValue.date),
})

async function submitForm() {
  const result = await formRef.value.validate()
  if (!result.valid) return

  emit('submit', { ...form })
}
</script>

<template>
  <v-form ref="formRef" class="admin-form" @submit.prevent="submitForm">
    <div class="admin-form-heading">
      <div>
        <p class="admin-eyebrow">{{ initialValue.id ? 'Úprava záznamu' : 'Nový záznam' }}</p>
        <h3>{{ initialValue.id ? 'Upraviť akciu' : 'Údaje o akcii' }}</h3>
      </div>
      <span class="admin-form-mark" aria-hidden="true">01</span>
    </div>

    <v-row>
      <v-col cols="12">
        <v-text-field
          v-model="form.title"
          label="Názov akcie *"
          placeholder="napr. Výstup na Strážov"
          :rules="[requiredRule]"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="form.category"
          label="Kategória *"
          placeholder="Horská túra"
          :rules="[requiredRule]"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="form.date"
          label="Dátum *"
          type="date"
          :rules="[requiredRule]"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field v-model="form.time" label="Čas stretnutia" type="time" variant="outlined" />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="form.place"
          label="Miesto / cieľ"
          placeholder="Strážov"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12">
        <v-text-field
          v-model="form.meeting"
          label="Miesto stretnutia"
          placeholder="Parkovisko pri obecnom úrade"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="form.route"
          label="Trasa"
          placeholder="12 km · stredne náročná"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="form.entry"
          label="Vstupné / poznámka"
          placeholder="Vstup voľný"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12">
        <v-textarea
          v-model="form.text"
          label="Popis akcie"
          placeholder="Krátky popis, ktorý sa zobrazí pri akcii."
          rows="3"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12">
        <v-textarea
          v-model="form.bring"
          label="Čo si priniesť"
          placeholder="Pevná obuv, voda, oblečenie podľa počasia..."
          rows="2"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12">
        <v-text-field
          v-model="form.image"
          label="Adresa obrázka"
          placeholder="/IMG/OptimalizovaneFotografie/nazov-suboru.webp"
          hint="Zadajte cestu k obrázku alebo jeho URL."
          persistent-hint
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="form.source"
          label="Zdroj obrázka"
          placeholder="Názov autora alebo zdroja"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="form.sourceUrl"
          label="Odkaz na zdroj"
          placeholder="https://"
          variant="outlined"
        />
      </v-col>
    </v-row>

    <div class="admin-form-actions">
      <p><b>*</b> Povinné údaje</p>
      <div>
        <v-btn type="button" variant="text" :disabled="loading" @click="emit('cancel')">
          Zrušiť
        </v-btn>
        <v-btn type="submit" color="primary" :loading="loading">
          {{ initialValue.id ? 'Uložiť zmeny' : 'Pridať akciu' }}
        </v-btn>
      </div>
    </div>
  </v-form>
</template>
