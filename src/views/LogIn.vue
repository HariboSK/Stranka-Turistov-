<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useCookieStore } from '../stores/cookieStore'
import { registerUser } from '../services/authService'

const activeForm = ref('login')
const errorMessage = ref('')
const isSubmitting = ref(false)
const email = ref('')
const password = ref('')
const name = ref('')
const rememberMe = ref(false)
const router = useRouter()
const authStore = useAuthStore()
const cookieStore = useCookieStore()

async function submitAuth() {
  errorMessage.value = ''
  isSubmitting.value = true

  try {
    if (activeForm.value === 'login') {
      const credentials = {
        email: email.value.trim(),
        password: password.value,
        rememberMe: rememberMe.value && cookieStore.rememberMe,
      }

      await authStore.login(credentials)
      await router.push(authStore.isAdmin ? '/admin/panel' : '/user')
      return
    }

    const result = await registerUser({
      name: name.value.trim(),
      email: email.value.trim(),
      password: password.value,
    })
    authStore.setUser(result)
    await router.push('/user')
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Nastala chyba pri komunikácii so serverom.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <RouterLink to="/" class="auth-back-link">
      <span aria-hidden="true">←</span>
      Späť na hlavnú stránku
    </RouterLink>
    <section class="auth-card">
      <img
        src="/IMG/maskot/FormularMaskot.png"
        alt="MaskotLogIn"
        class="form-mascot"
        aria-hidden="true"
      />
      <RouterLink to="/" class="auth-logo-link">
        <img src="/IMG/navbar/logo.webp" alt="Logo turistov" class="auth-logo" />
      </RouterLink>
      <p class="section-label">KLUB SLOVENSKÝCH TURISTOV</p>
      <h1 v-if="activeForm === 'login'">Vitajte<br /><em>späť.</em></h1>
      <h1 v-else>Pridajte sa<br /><em>k nám.</em></h1>

      <form v-if="activeForm === 'login'" class="auth-form" @submit.prevent="submitAuth">
        <div class="auth-field">
          <label for="login-email">Email</label>
          <input
            id="login-email"
            v-model="email"
            name="email"
            type="email"
            autocomplete="email"
            required
          />
        </div>
        <div class="auth-field">
          <label for="login-password">Heslo</label>
          <input
            id="login-password"
            v-model="password"
            name="password"
            type="password"
            autocomplete="current-password"
            required
          />
        </div>
        <label class="auth-remember-me">
          <input
            v-model="rememberMe"
            name="rememberMe"
            type="checkbox"
            :disabled="!cookieStore.rememberMe"
          />
          Zapamätať si ma
        </label>
        <small v-if="!cookieStore.rememberMe" class="auth-remember-note">
          Dlhodobé prihlásenie povoľ v nastaveniach cookies.
        </small>
        <button type="submit" class="auth-submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Prihlasujem...' : 'Prihlásiť sa' }}
        </button>
      </form>

      <form v-else class="auth-form" @submit.prevent="submitAuth">
        <div class="auth-field">
          <label for="register-name">Meno</label>
          <input
            id="register-name"
            v-model="name"
            name="name"
            type="text"
            autocomplete="name"
            required
          />
        </div>
        <div class="auth-field">
          <label for="register-email">Email</label>
          <input
            id="register-email"
            v-model="email"
            name="email"
            type="email"
            autocomplete="email"
            required
          />
        </div>
        <div class="auth-field">
          <label for="register-password">Heslo</label>
          <input
            id="register-password"
            v-model="password"
            name="password"
            type="password"
            autocomplete="new-password"
            required
          />
        </div>
        <button type="submit" class="auth-submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Vytváram...' : 'Vytvoriť účet' }}
        </button>
      </form>

      <p v-if="errorMessage" class="auth-error" role="alert">{{ errorMessage }}</p>
      <button
        type="button"
        class="auth-switch"
        @click="activeForm = activeForm === 'login' ? 'register' : 'login'"
      >
        {{ activeForm === 'login' ? 'Ešte nemáte účet? Registrácia' : 'Už máte účet? Prihlásenie' }}
      </button>
    </section>
  </main>
</template>

<style src="../assets/styles/shared.css"></style>
<style scoped src="../assets/styles/auth.css"></style>
