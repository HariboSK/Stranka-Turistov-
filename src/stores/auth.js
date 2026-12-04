import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { loginUser } from '../services/authService'
import { useRouter } from 'vue-router'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = computed(() => user.value !== null)
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function login(credentials) {
    const result = await loginUser(credentials)
    if (result.role !== 'admin' && result.role !== 'user') {
      throw new Error('Server nevrátil platnú používateľskú rolu.')
    }

    user.value = { role: result.role }
  }

  const router = useRouter()

  // Odhlásenie
  function logout() {
    user.value = null
    router.push('/login')
  }

  return {
    user,
    isAuthenticated,
    isAdmin,
    login,
    logout
  }
})