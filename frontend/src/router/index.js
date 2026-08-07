import { createRouter, createWebHistory } from 'vue-router'
import CreateEventView from '../views/CreateEventView.vue'
import EventDetailView from '../views/EventDetailView.vue'
import EventsListView from '../views/EventsListView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      redirect: '/events',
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
    },
    {
      path: '/events/:id',
      name: 'event-detail',
      component: EventDetailView,
    },
  ],
})

export default router
