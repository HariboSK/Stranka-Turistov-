<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '../components/layout/Navbar.vue'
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
        <section class="report-card">
          <RouterLink to="/" class="auth-back-link">
            <span aria-hidden="true">←</span>
            Späť na hlavnú stránku
          </RouterLink>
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
                rows="3"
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
  background: url('/IMG/OptimalizovaneFotografie/KontaktPozadie.webp') center / cover no-repeat;
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}

.auth-back-link {
  align-items: center;
  background:
    linear-gradient(var(--forest), var(--forest)) left center / 0 100% no-repeat,
    var(--paper);
  border: 1px solid var(--forest);
  color: var(--forest);
  display: inline-flex;
  font-size: 11px;
  font-weight: 700;
  gap: 10px;
  letter-spacing: 0.06em;
  margin-bottom: 16px;
  padding: 12px 16px;
  text-decoration: none;
  text-transform: uppercase;
  transition:
    background-size 0.3s ease,
    color 0.3s ease;
}

.auth-back-link:hover {
  background-size:
    100% 100%,
    auto;
  color: var(--sun);
}

.auth-back-link:focus-visible {
  outline: 2px solid var(--sun);
  outline-offset: 4px;
}

.report-content {
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  min-height: 0;
  padding: 10px clamp(14px, 4vw, 36px);
}

.report-shell {
  margin: 0 auto;
  max-width: 880px;
  width: 100%;
}

.report-card {
  background: var(--cream);
  border: 1px solid var(--line);
  color: var(--ink);
  padding: clamp(18px, 3vh, 32px) clamp(20px, 4vw, 42px);
}

.report-label {
  color: var(--moss);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  margin: 0 0 8px;
}

.report-card h1 {
  font-size: clamp(32px, 5vh, 52px);
  letter-spacing: -0.07em;
  line-height: 1;
  margin: 0;
}

.report-card h1 em {
  color: var(--sun);
  font-style: normal;
}

.report-intro {
  color: var(--moss);
  font-size: 14px;
  line-height: 1.45;
  margin: 8px 0 16px;
  max-width: 600px;
}

.report-form {
  display: grid;
  gap: 12px 16px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.report-field {
  display: grid;
  gap: 5px;
}

.report-field:nth-child(3),
.report-footer {
  grid-column: 1 / -1;
}

.report-field label {
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
}

.report-field input,
.report-field select,
.report-field textarea {
  background: var(--paper);
  border: 1px solid var(--moss);
  border-radius: 0;
  color: var(--ink);
  font: inherit;
  padding: 9px 11px;
  width: 100%;
}

.report-field input::placeholder,
.report-field textarea::placeholder {
  color: var(--moss);
}

.report-field select:invalid {
  color: var(--moss);
}

.report-field select option {
  background: var(--paper);
  color: var(--ink);
}

.report-field input:focus,
.report-field select:focus,
.report-field textarea:focus {
  border-color: var(--sun);
  outline: 2px solid var(--sun);
  outline-offset: 1px;
}

.report-field textarea {
  min-height: 78px;
  resize: none;
}

.report-footer {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  margin-top: 0;
}

.report-footer p {
  color: var(--moss);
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
  justify-content: center;
  padding: 11px 16px;
}

.report-submit:hover {
  background: var(--sun-light);
  border-color: var(--sun-light);
}

.report-submit:focus-visible,
.auth-back-link:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}

.report-page :deep(.navbar li:nth-last-child(2) .nav-link) {
  background: var(--sun);
  transition: none;
}

.report-page :deep(.navbar li:nth-last-child(2) .nav-link:hover) {
  background: var(--sun);
  color: var(--ink);
  transform: none;
}

@media (max-width: 520px) {
  .report-form {
    grid-template-columns: 1fr;
  }

  .report-field:nth-child(3),
  .report-footer {
    grid-column: auto;
  }

  .report-footer {
    align-items: stretch;
    flex-direction: column;
  }

  .report-submit {
    width: 100%;
  }
}

@media (max-height: 700px) {
  .report-content {
    padding-bottom: 4px;
    padding-top: 4px;
  }

  .auth-back-link {
    margin-bottom: 10px;
  }

  .report-card {
    padding-bottom: 14px;
    padding-top: 14px;
  }

  .report-label {
    margin-bottom: 5px;
  }

  .report-intro {
    margin-bottom: 10px;
    margin-top: 5px;
  }

  .report-form {
    gap: 8px 12px;
  }

  .report-field textarea {
    min-height: 62px;
  }
}
</style>
