<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '../components/layout/Navbar.vue'
import FooterSection from '../components/layout/FooterSection.vue'
import { sendContactMessage } from '../services/contactService'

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

    await sendContactMessage(payload)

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
  <Navbar />

  <main>
    <section class="kontakt-section">
      <div class="container">
        <p class="section-label">05 / SPOJME SA</p>
        <h1 class="kontakt-title">Uvidíme sa<br /><em>na chodníku.</em></h1>
        <p class="kontakt-popis">
          Máte otázky? Chcete sa pripojiť k nám? Napíšte nám a ozveme sa vám.
        </p>
        
        <div class="kontakt-container">
          <form class="contact-form" id="contactForm" novalidate @submit.prevent="submitContact">
            <div class="form-group">
              <label for="name">Meno</label>
              <input type="text" id="name" name="name" required />
              <small class="error-message" id="nameError"></small>
            </div>
            <div class="form-group">
              <label for="email">Email</label>
              <input type="email" id="email" name="email" required />
              <small class="error-message" id="emailError"></small>
            </div>
            <div class="form-group">
              <label for="phone">Telefón</label>
              <input type="tel" id="phone" name="phone" />
              <small class="error-message" id="phoneError"></small>
            </div>
            <div class="form-group">
              <label for="subject">Predmet</label>
              <select id="subject" name="subject" required>
                <option value="">-- Vyberte --</option>
                <option value="chcem_sem">Chcem sa prihlásiť na zájazd</option>
                <option value="pripojit">Chcem sa pripojiť</option>
                <option value="informacie">Informácie o akciách</option>
                <option value="ina">Iné</option>
              </select>
              <small class="error-message" id="subjectError"></small>
            </div>
            <div class="form-group">
              <label for="message">Správa</label>
              <textarea id="message" name="message" rows="6" required></textarea>
              <small class="error-message" id="messageError"></small>
            </div>
            <div class="form-group checkbox-group">
              <input type="checkbox" id="consent" name="consent" required />
              <label for="consent" class="checkbox-label">Súhlasím so spracovaním mojich osobných údajov</label>
              <small class="error-message" id="consentError"></small>
            </div>
            <button type="submit" class="btn-submit" :disabled="isSubmitting">
              {{ isSubmitting ? 'Odosielam...' : 'Poslať správu' }}
            </button>
            <p v-if="formError" class="error-message" role="alert">{{ formError }}</p>
          </form>
          <img
            src="/IMG/maskot/MaskotSLogomKlubu.webp"
            alt="Maskot turistov"
            class="kontakt-maskot"
          />
        </div>
      </div>
    </section>
  </main>

  <FooterSection />
</template>

<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/kontakt.css"></style>
