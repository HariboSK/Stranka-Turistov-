<script setup>
import { reactive, ref } from 'vue'

const props = defineProps({
  initialValue: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['submit', 'cancel'])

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

function setImageFile(event) {
  imageFile.value = event.target.files?.[0] || null
}

function submitForm() {
  emit('submit', { ...form, imageFile: imageFile.value })
}
</script>

<template>
  <form class="admin-form" @submit.prevent="submitForm">
    <div class="admin-form-heading">
      <div>
        <p class="admin-eyebrow">Nový záznam</p>
        <h3>Fotografia a kolekcia</h3>
      </div>
      <span class="admin-form-mark" aria-hidden="true">01</span>
    </div>

    <div class="admin-form-grid">
      <label class="admin-field admin-field-wide">
        <span>Názov kolekcie <b>*</b></span>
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
          <option
            v-for="(month, index) in [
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
            ]"
            :key="month"
            :value="index + 1"
          >
            {{ month }}
          </option>
        </select>
      </label>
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
        <small>Pridanie súboru na server bude doplnené v logike.</small>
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
          Pripraviť fotografiu <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  </form>
</template>
