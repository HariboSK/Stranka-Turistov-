import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import HomeView from '../views/HomeView.vue'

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
    }
    else if (to.name === 'akcie') {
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
  const needsAuthCheck = to.meta.requiresAuth || to.meta.requiresAdmin || to.name === 'Prihlasenie'

  if (needsAuthCheck && !authStore.authChecked) {
    try {
      await authStore.checkAuth()
    } catch (error) {
      console.error('Nepodarilo sa overiť prihlásenie.', error)

      if (to.meta.requiresAuth) {
        return { name: 'Prihlasenie' }
      }
    }
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'Prihlasenie' }
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return authStore.isAuthenticated ? { name: 'user' } : { name: 'Prihlasenie' }
  }

  if (to.name === 'Prihlasenie' && authStore.isAuthenticated) {
    return authStore.isAdmin ? { name: 'admin-panel' } : { name: 'user' }
  }
})

export default router
