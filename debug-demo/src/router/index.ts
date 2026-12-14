import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import UserProfile from '../views/UserProfile.vue'
import FansList from '../views/FansList.vue'

const router = createRouter({
  history: import.meta.env.VITE_STATIC === '1' ? createWebHashHistory() : createWebHistory(),
  routes: [
    { path: '/', redirect: '/user/42' },
    { path: '/login', component: { render: () => null }, meta: { login: true } },
    { path: '/user/:id(\\d+)', component: UserProfile, meta: { requiresAuth: true } },
    { path: '/user/:id(\\d+)/fans', component: FansList, meta: { requiresAuth: true } },
  ],
})

router.beforeEach(to => {
  if (to.meta.requiresAuth && !localStorage.getItem('token')) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

export default router
