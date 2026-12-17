import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import HomeView from '../views/HomeView.vue'

// Priame overenie autorizácie proti chránenému admin API
async function verifyAdminApi() {
  try {
    const response = await fetch('/api/admin/verify', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    })

    if (response.status === 401) return 'unauthorized'
    if (response.status === 403) return 'forbidden'
    if (!response.ok) return 'error'

    const data = await response.json().catch(() => null)
    if (!data || typeof data.authorized !== 'boolean') return 'error'

    return data.authorized && data.user?.role === 'admin' ? 'ok' : 'forbidden'
  } catch (error) {
    console.error('Nepodarilo sa overiť oprávnenia na admin API.', error)
    return 'error'
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }

    if (to.hash || to.name === 'trasy') {
      return {
        el: to.hash || '#trasy',
        top: -90,
        behavior: 'instant',
      }
    } else if (to.name === 'akcie') {
      return {
        el: to.hash || '#akcie',
        top: -90,
        behavior: 'instant',
      }
    }

    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'Domov',
      component: HomeView,
    },
    {
      path: '/domov',
      name: 'domov',
      component: HomeView,
    },
    {
      path: '/trasy',
      name: 'trasy',
      component: HomeView,
    },
    {
      path: '/akcie',
      name: 'akcie',
      component: HomeView,
    },
    {
      path: '/onas',
      name: 'onas',
      component: () => import('../views/OnasView.vue'),
    },
    {
      path: '/galeria',
      name: 'galeria',
      component: () => import('../views/GaleriaView.vue'),
    },
    {
      path: '/kontakt',
      name: 'kontakt',
      component: () => import('../views/KontaktView.vue'),
    },
    {
      path: '/dakujeme',
      name: 'dakujeme',
      component: () => import('../views/DakujemeView.vue'),
    },
    {
      path: '/nahlasenie',
      name: 'nahlasenie',
      component: () => import('../views/NahlasenieView.vue'),
    },
    {
      path: '/ucet',
      name: 'ucet',
      redirect: '/login',
    },
    {
      path: '/login',
      name: 'Prihlasenie',
      component: () => import('../views/LogIn.vue'),
    },
    {
      path: '/admin',
      name: 'admin',
      redirect: '/login',
    },
    {
      path: '/admin/panel',
      component: () => import('../views/AdminPanelView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
      children: [
        {
          path: '',
          name: 'admin-panel',
          redirect: { name: 'admin-akcie' },
        },
        {
          path: 'akcie',
          name: 'admin-akcie',
          component: () => import('../views/AdminAkcieView.vue'),
        },
        {
          path: 'galeria',
          name: 'admin-galeria',
          component: () => import('../views/AdminGaleriaView.vue'),
        },
        {
          path: 'nastavenia',
          name: 'admin-nastavenia',
          component: () => import('../views/AdminNastaveniaView.vue'),
        },
      ],
    },
    {
      path: '/user',
      component: () => import('../views/UserView.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: 'udaje',
          name: 'user-details',
          component: () => import('../views/UserDetailsView.vue'),
        },
        {
          path: 'oblubene',
          name: 'user-favorites',
          component: () => import('../views/UserFavoritesView.vue'),
        },
        { path: '', redirect: { name: 'user-details' } },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/404View.vue'),
    },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  const requiresAdmin = to.matched.some((record) => record.meta.requiresAdmin)
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth) || requiresAdmin
  const needsAuthCheck = requiresAuth || to.name === 'Prihlasenie'

  if (needsAuthCheck && !authStore.authChecked) {
    try {
      await authStore.checkAuth()
    } catch (error) {
      console.error('Nepodarilo sa overiť prihlásenie.', error)

      if (requiresAuth) {
        return { name: 'Prihlasenie', query: { redirect: to.fullPath } }
      }
    }
  }

  if (requiresAuth && !authStore.isAuthenticated) {
    return { name: 'Prihlasenie', query: { redirect: to.fullPath } }
  }

  // Pri každom vstupe na admin stránku sa overí platná admin session priamo cez server
  if (requiresAdmin) {
    const adminStatus = await verifyAdminApi()

    if (adminStatus === 'ok') {
      return true
    }

    if (adminStatus === 'forbidden') {
      return { name: 'user-details' }
    }

    if (adminStatus === 'unauthorized') {
      try {
        await authStore.checkAuth()
      } catch {
        // Presmerovanie na prihlásenie prebehne nižšie
      }
    }

    return { name: 'Prihlasenie', query: { redirect: to.fullPath } }
  }

  if (to.name === 'Prihlasenie' && authStore.isAuthenticated) {
    if (authStore.isAdmin) {
      const adminStatus = await verifyAdminApi()
      if (adminStatus === 'ok') {
        return { name: 'admin-panel' }
      }
      if (adminStatus === 'forbidden') {
        return { name: 'user-details' }
      }
      
      return true
    }

    return { name: 'user-details' }
  }
})

export default router
