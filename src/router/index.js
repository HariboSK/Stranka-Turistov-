import { createRouter, createWebHistory } from 'vue-router'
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
      name: 'admin-panel',
      component: () => import('../views/AdminPanelView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/user',
      name: 'user',
      component: () => import('../views/UserView.vue'),
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/404View.vue'),
    },
  ],
})

export default router
