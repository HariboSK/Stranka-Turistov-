import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getCurrentUser, loginUser, logoutUser } from '../services/authService'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const authChecked = ref(false)
  const isAuthenticated = computed(() => user.value !== null)
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function login(credentials) {
    const result = await loginUser(credentials)
    if (result.role !== 'admin' && result.role !== 'user') {
      throw new Error('Server nevrátil platnú používateľskú rolu.')
    }

    user.value = { id: result.id, role: result.role }
    authChecked.value = true
  }

  async function checkAuth(force = false) {
    if (authChecked.value && !force) return

    user.value = await getCurrentUser()
    authChecked.value = true
  }

  async function logout() {
    await logoutUser()
    user.value = null
    authChecked.value = true
  }

  return {
    user,
    authChecked,
    isAuthenticated,
    isAdmin,
    login,
    checkAuth,
    logout
  }
})