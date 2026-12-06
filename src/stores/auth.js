import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getCurrentUser, loginUser, logoutUser } from '../services/authService'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const authChecked = ref(false)
  const isAuthenticated = computed(() => user.value !== null)
  const isAdmin = computed(() => user.value?.role === 'admin')
  let authCheckPromise

  function setUser(userData) {
    if (!Number.isInteger(userData?.id)) {
      throw new Error('Server nevrátil platné ID používateľa.')
    }
    if (userData.role !== 'admin' && userData.role !== 'user') {
      throw new Error('Server nevrátil platnú rolu používateľa.')
    }
    if (typeof userData.email !== 'string') {
      throw new Error('Server nevrátil email používateľa. Reštartuj backend.')
    }

    user.value = {
      id: userData.id,
      role: userData.role,
      email: userData.email,
    }
    authChecked.value = true
  }

  async function login(credentials) {
    setUser(await loginUser(credentials))
  }

  async function checkAuth(force = false) {
    if (authChecked.value && !force) return
    if (authCheckPromise && !force) return authCheckPromise

    const checkPromise = (async () => {
      const currentUser = await getCurrentUser()
      if (currentUser) {
        setUser(currentUser)
      } else {
        user.value = null
        authChecked.value = true
      }
    })()

    authCheckPromise = checkPromise
    try {
      await checkPromise
    } finally {
      if (authCheckPromise === checkPromise) {
        authCheckPromise = undefined
      }
    }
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
    setUser,
    login,
    checkAuth,
    logout,
  }
})
