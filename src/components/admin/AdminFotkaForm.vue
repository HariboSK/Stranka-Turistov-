<script setup>
import { computed, reactive, ref } from 'vue'

const props = defineProps({
  initialValue: {
    type: Object,
    default: () => ({}),
  },
  collections: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['submit', 'cancel'])
const isEditing = computed(() => Boolean(props.initialValue?.src))

const NEW_COLLECTION_VALUE = '__new__'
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

const matchedCollection = props.initialValue?.collection
  ? props.collections.find(
      (item) =>
        item.collection === props.initialValue.collection &&
        Number(item.year) === Number(props.initialValue.year) &&
        Number(item.month) === Number(props.initialValue.month),
    )
  : null

const selectedCollectionKey = ref(
  matchedCollection?.key || (props.collections.length ? '' : NEW_COLLECTION_VALUE),
)

const isNewCollection = computed(
  () => !props.collections.length || selectedCollectionKey.value === NEW_COLLECTION_VALUE,
)

const form = reactive({
  collection: '',
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
  title: '',
  description: '',
  src: '',
  ...props.initialValue,
})
const imageFile = ref(null)

function onCollectionChange() {
  const chosen = props.collections.find((item) => item.key === selectedCollectionKey.value)
  if (chosen) {
    form.collection = chosen.collection
    form.year = chosen.year
    form.month = chosen.month
  } else {
    form.collection = ''
    form.year = new Date().getFullYear()
    form.month = new Date().getMonth() + 1
  }
}

function setImageFile(event) {
  imageFile.value = event.target.files?.[0] || null
}

function submitForm() {
  const chosen = props.collections.find((item) => item.key === selectedCollectionKey.value)
  const payload = chosen
    ? {
        ...form,
        collection: chosen.collection,
        year: chosen.year,
        month: chosen.month,
        imageFile: imageFile.value,
      }
    : {
        ...form,
        collection: form.collection.trim(),
        imageFile: imageFile.value,
      }

  emit('submit', payload)
}
</script>

<template>
  <form class="admin-form" @submit.prevent="submitForm">
    <div class="admin-form-heading">
      <div>
        <p class="admin-eyebrow">{{ isEditing ? 'Úprava záznamu' : 'Nový záznam' }}</p>
        <h3>{{ isEditing ? 'Upraviť fotografiu' : 'Fotografia a kolekcia' }}</h3>
      </div>
      <span class="admin-form-mark" aria-hidden="true">01</span>
    </div>

    <div class="admin-form-grid">
      <label v-if="collections.length" class="admin-field admin-field-wide">
        <span>Kam pridať fotografiu <b>*</b></span>
        <select
          v-model="selectedCollectionKey"
          name="collectionTarget"
          required
          @change="onCollectionChange"
        >
          <option disabled value="">Vyberte existujúcu kolekciu alebo vytvorte novú…</option>
          <optgroup label="Existujúce kolekcie">
            <option v-for="item in collections" :key="item.key" :value="item.key">
              {{ item.collection }} ({{ months[item.month - 1] }} {{ item.year }})
            </option>
          </optgroup>
          <option :value="NEW_COLLECTION_VALUE">+ Vytvoriť novú kolekciu</option>
        </select>
      </label>

      <template v-if="isNewCollection">
        <label class="admin-field admin-field-wide">
          <span>Názov novej kolekcie <b>*</b></span>
          <input
            v-model="form.collection"
            type="text"
            name="collection"
            placeholder="napr. Jesenná túra na Strážov"
            required
          />
        </label>
        <label class="admin-field">
          <span>Rok <b>*</b></span>
          <input
            v-model.number="form.year"
            type="number"
            name="year"
            min="2000"
            max="2100"
            required
          />
        </label>
        <label class="admin-field">
          <span>Mesiac <b>*</b></span>
          <select v-model.number="form.month" name="month" required>
            <option v-for="(month, index) in months" :key="month" :value="index + 1">
              {{ month }}
            </option>
          </select>
        </label>
      </template>

      <label class="admin-field admin-field-wide">
        <span>Názov fotografie <b>*</b></span>
        <input
          v-model="form.title"
          type="text"
          name="title"
          placeholder="napr. Výhľad z vrcholu"
          required
        />
      </label>
      <label class="admin-field admin-field-wide">
        <span>Popis fotografie</span>
        <textarea
          v-model="form.description"
          name="description"
          rows="3"
          placeholder="Krátky opis záberu."
        />
      </label>
      <label class="admin-field admin-field-wide">
        <span>Vybrať súbor</span>
        <input type="file" name="imageFile" accept="image/*" @change="setImageFile" />
        <small>Podporované formáty: JPG, PNG, WebP, GIF (max. 10 MB).</small>
      </label>
      <label class="admin-field admin-field-wide">
        <span>Adresa fotografie</span>
        <input
          v-model="form.src"
          type="text"
          name="src"
          placeholder="/IMG/nazov-suboru.webp alebo https://"
        />
        <small>Použite existujúcu cestu alebo vložte URL obrázka.</small>
      </label>
    </div>

    <div class="admin-form-actions">
      <p><b>*</b> Povinné údaje</p>
      <div>
        <button type="button" class="admin-button admin-button-quiet" @click="emit('cancel')">
          Zrušiť
        </button>
          <button type="submit" class="admin-button admin-button-primary">
            {{ isEditing ? 'Uložiť zmeny' : 'Pridať fotografiu' }} <span aria-hidden="true">→</span>
          </button>
      </div>
    </div>
  </form>
</template>
