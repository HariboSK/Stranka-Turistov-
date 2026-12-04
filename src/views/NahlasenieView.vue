<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '../components/layout/Navbar.vue'
import FooterSection from '../components/layout/FooterSection.vue'
import { sendReport } from '../services/reportService'

const router = useRouter()
const formError = ref('')
const isSubmitting = ref(false)

async function submitContact(event) {
  const form = event.currentTarget
  if (!form.reportValidity()) return

  formError.value = ''
  isSubmitting.value = true

  try {
    const formData = new FormData(form)
    const payload = Object.fromEntries(formData.entries())
    payload.consent = formData.has('consent')

    await sendReport(payload)

    form.reset()
    await router.push('/dakujeme')
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Nastala chyba pri odosielaní.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="report-page">
    <Navbar />
    <main class="report-content">
      <div class="report-shell">
        <RouterLink to="/" class="report-back">← Späť na hlavnú stránku</RouterLink>

        <section class="report-card">
          <p class="report-label">POMÔŽTE NÁM SA ZLEPŠIŤ</p>
          <h1>Nahlásenie <em>problému</em></h1>
          <p class="report-intro">
            Našli ste na stránke chybu alebo nesprávnu informáciu? Napíšte nám, čo sa stalo.
          </p>

          <form class="report-form" novalidate @submit.prevent="submitContact">
            <div class="report-field">
              <label for="problem-subject">Predmet problému</label>
              <input
                id="problem-subject"
                name="nadpis"
                type="text"
                placeholder="Napríklad: Nesprávne informácie o trase"
                required
              />
            </div>

            <div class="report-field">
              <label for="problem-type">Typ problému</label>
              <select id="problem-type" name="subject" required>
                <option value="" disabled selected>Vyberte typ problému</option>
                <option value="incorrect-information">Nesprávna informácia</option>
                <option value="page-error">Chyba na stránke</option>
                <option value="form-issue">Problém s formulárom</option>
                <option value="other">Iné</option>
              </select>
            </div>

            <div class="report-field">
              <label for="problem-description">Popis problému</label>
              <textarea
                id="problem-description"
                name="description"
                rows="7"
                placeholder="Opíšte, kde ste problém našli a čo sa stalo..."
                required
              ></textarea>
            </div>

            <div class="report-footer">
              <p>Čím presnejší bude popis, tým ľahšie problém nájdeme.</p>
              <button type="submit" class="report-submit" :disabled="isSubmitting">{{ isSubmitting ? 'Odosielam...' : 'Poslať správu' }}</button>
              <p v-if="formError" class="error-message" role="alert">{{ formError }}</p>
            </div>
          </form>
        </section>
      </div>
    </main>
    <FooterSection />
  </div>
</template>

<style scoped>
.report-page {
  background:
    linear-gradient(120deg, rgba(10, 18, 7, 0.9), rgba(10, 18, 7, 0.62)),
    url('/IMG/mountain-clouds.jpg') center / cover;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.report-content {
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  padding: clamp(32px, 6vh, 64px) 20px;
}

.report-shell {
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.report-back {
  color: var(--cream);
  display: inline-block;
  font-size: 14px;
  margin-bottom: 20px;
  transition: color 0.2s ease;
}

.report-back:hover {
  color: var(--sun-light);
}

.report-card {
  background: var(--ink);
  border: 1px solid rgba(248, 246, 240, 0.14);
  color: var(--cream);
  padding: clamp(28px, 6vw, 64px);
}

.report-label {
  color: var(--sun);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  margin: 0 0 18px;
}

.report-card h1 {
  font-size: clamp(42px, 8vw, 76px);
  letter-spacing: -0.07em;
  line-height: 0.95;
  margin: 0;
}

.report-card h1 em {
  color: var(--sun);
  font-style: normal;
}

.report-intro {
  color: var(--muted-light);
  font-size: 16px;
  line-height: 1.65;
  margin: 20px 0 34px;
  max-width: 520px;
}

.report-form {
  display: grid;
  gap: 22px;
}

.report-field {
  display: grid;
  gap: 9px;
}

.report-field label {
  color: var(--cream);
  font-size: 14px;
  font-weight: 600;
}

.report-field input,
.report-field select,
.report-field textarea {
  background: rgba(248, 246, 240, 0.06);
  border: 1px solid rgba(248, 246, 240, 0.25);
  border-radius: 0;
  color: var(--cream);
  font: inherit;
  padding: 14px 15px;
  width: 100%;
}

.report-field input::placeholder,
.report-field textarea::placeholder {
  color: rgba(248, 246, 240, 0.48);
}

.report-field select:invalid {
  color: rgba(248, 246, 240, 0.48);
}

.report-field select option {
  background: var(--ink);
  color: var(--cream);
}

.report-field input:focus,
.report-field select:focus,
.report-field textarea:focus {
  border-color: var(--sun);
  outline: 2px solid rgba(217, 164, 65, 0.22);
  outline-offset: 1px;
}

.report-field textarea {
  min-height: 170px;
  resize: vertical;
}

.report-footer {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  justify-content: space-between;
  margin-top: 4px;
}

.report-footer p {
  color: var(--muted-light);
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
  max-width: 280px;
}

.report-submit {
  align-items: center;
  background: var(--sun);
  border: 1px solid var(--sun);
  color: var(--ink);
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-weight: 700;
  gap: 18px;
  justify-content: center;
  padding: 14px 20px;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.report-submit:hover {
  background: var(--sun-light);
  border-color: var(--sun-light);
}

.report-submit:focus-visible,
.report-back:focus-visible {
  outline: 2px solid var(--sun-light);
  outline-offset: 4px;
}

@media (max-width: 520px) {
  .report-content {
    padding-left: 14px;
    padding-right: 14px;
  }

  .report-footer {
    align-items: stretch;
    flex-direction: column;
  }

  .report-submit {
    width: 100%;
  }
}
</style>
