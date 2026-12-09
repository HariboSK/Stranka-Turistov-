import { createApp } from 'vue'
import {createPinia} from 'pinia'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import {sendClientError} from './services/clientErrorService.js'
import './assets/styles/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// funckie na posielanie chýb na server, aby sa dali analyzovať a opraviť 
function logClientError(error, source) {
  const normalizedError = error instanceof Error ? error : new Error(String(error))

  void sendClientError({
    message: normalizedError.message,
    stack: normalizedError.stack,
    route: router.currentRoute.value.fullPath,
    source: source ? source : 'unknown',
  }).catch(loggingError => {
    console.error('Nepodarilo sa zaznamenať chybu na strane klienta.', loggingError)
  })
}

app.config.errorHandler = (error, _instance, info) => {
  console.error('Nepodarilo sa spracovať chybu na strane klienta.', error, info)
  logClientError(error, info)
}

window.addEventListener('error', (event) => {
  const error = event.error || event.message
  console.error('Nepodarilo sa spracovať chybu na strane klienta.', error)
  logClientError(error, 'window')
})

window.addEventListener('unhandledrejection', (event) => {
  console.error('Nepodarilo sa spracovať chybu na strane klienta.', event.reason)
  logClientError(event.reason, 'nezachytené zlyhanie asynchrónnej operácie')
})

app.mount('#app')

const authStore = useAuthStore(pinia)
authStore.checkAuth().catch((error) => {
  console.error('Nepodarilo sa overiť prihlásenie.', error)
})