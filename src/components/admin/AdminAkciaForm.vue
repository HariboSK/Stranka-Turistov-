<script setup>
import { reactive } from 'vue'

const props = defineProps({
  initialValue: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['submit', 'cancel'])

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
})

function submitForm() {
  emit('submit', { ...form })
}
</script>

<template>
  <form class="admin-form" @submit.prevent="submitForm">
    <div class="admin-form-heading">
      <div>
        <p class="admin-eyebrow">Nový záznam</p>
        <h3>Údaje o akcii</h3>
      </div>
      <span class="admin-form-mark" aria-hidden="true">01</span>
    </div>

    <div class="admin-form-grid">
      <label class="admin-field admin-field-wide">
        <span>Názov akcie <b>*</b></span>
        <input
          v-model="form.title"
          type="text"
          name="title"
          placeholder="napr. Výstup na Strážov"
          required
        />
      </label>

      <label class="admin-field">
        <span>Kategória <b>*</b></span>
        <input
          v-model="form.category"
          type="text"
          name="category"
          placeholder="Horská túra"
          required
        />
      </label>
      <label class="admin-field">
        <span>Dátum <b>*</b></span>
        <input v-model="form.date" type="date" name="date" required />
      </label>
      <label class="admin-field">
        <span>Čas stretnutia</span>
        <input v-model="form.time" type="time" name="time" />
      </label>
      <label class="admin-field">
        <span>Miesto / cieľ</span>
        <input v-model="form.place" type="text" name="place" placeholder="Strážov" />
      </label>
      <label class="admin-field admin-field-wide">
        <span>Miesto stretnutia</span>
        <input
          v-model="form.meeting"
          type="text"
          name="meeting"
          placeholder="Parkovisko pri obecnom úrade"
        />
      </label>
      <label class="admin-field">
        <span>Trasa</span>
        <input
          v-model="form.route"
          type="text"
          name="route"
          placeholder="12 km · stredne náročná"
        />
      </label>
      <label class="admin-field">
        <span>Vstupné / poznámka</span>
        <input v-model="form.entry" type="text" name="entry" placeholder="Vstup voľný" />
      </label>
      <label class="admin-field admin-field-wide">
        <span>Popis akcie</span>
        <textarea
          v-model="form.text"
          name="text"
          rows="3"
          placeholder="Krátky popis, ktorý sa zobrazí pri akcii."
        />
      </label>
      <label class="admin-field admin-field-wide">
        <span>Čo si priniesť</span>
        <textarea
          v-model="form.bring"
          name="bring"
          rows="2"
          placeholder="Pevná obuv, voda, oblečenie podľa počasia..."
        />
      </label>
      <label class="admin-field admin-field-wide">
        <span>Adresa obrázka</span>
        <input v-model="form.image" type="text" name="image" placeholder="/IMG/nazov-suboru.webp" />
        <small>Zadajte cestu k obrázku alebo jeho URL.</small>
      </label>
      <label class="admin-field">
        <span>Zdroj obrázka</span>
        <input
          v-model="form.source"
          type="text"
          name="source"
          placeholder="Názov autora alebo zdroja"
        />
      </label>
      <label class="admin-field">
        <span>Odkaz na zdroj</span>
        <input v-model="form.sourceUrl" type="url" name="sourceUrl" placeholder="https://" />
      </label>
    </div>

    <div class="admin-form-actions">
      <p><b>*</b> Povinné údaje</p>
      <div>
        <button type="button" class="admin-button admin-button-quiet" @click="emit('cancel')">
          Zrušiť
        </button>
        <button type="submit" class="admin-button admin-button-primary">
          Pripraviť akciu <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  </form>
</template>
