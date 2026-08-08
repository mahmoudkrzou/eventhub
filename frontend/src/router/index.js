import { createRouter, createWebHistory } from 'vue-router'
import { getStoredAccessToken } from '../auth/authSession'
import CreateEventView from '../views/CreateEventView.vue'
import EventDetailView from '../views/EventDetailView.vue'
import EventsListView from '../views/EventsListView.vue'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      redirect: '/events',
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/events',
      name: 'events',
      component: EventsListView,
    },
    {
      path: '/events/new',
      name: 'create-event',
      component: CreateEventView,
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/events/:id',
      name: 'event-detail',
      component: EventDetailView,
    },
  ],
})

router.beforeEach((to) => {
  const hasStoredToken = Boolean(getStoredAccessToken())

  if (to.meta.requiresAuth && !hasStoredToken) {
    return {
      name: 'login',
      query: {
        redirect: to.fullPath,
      },
    }
  }

  if (to.name === 'login' && hasStoredToken) {
    return {
      name: 'events',
    }
  }

  return true
})

export default router
