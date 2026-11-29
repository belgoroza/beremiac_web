// beremiac_front/src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/login' },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/auth/LoginView.vue'),
    meta: { guestOnly: true }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../views/dashboard/DashboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard/users',
    name: 'users',
    component: () => import('../views/users/UsersView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard/roles',
    name: 'roles',
    component: () => import('../views/roles/RolesView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard/prestadores',
    name: 'prestadores',
    component: () => import('../views/prestadores/PrestadoresView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard/especialidades',
    name: 'especialidades',
    component: () => import('../views/especialidades/EspecialidadesView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard/gestion',
    name: 'gestion',
    component: () => import('../views/gestion/GestionView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard/bitacora',
    name: 'bitacora',
    component: () => import('../views/gestion/BitacoraView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard/reportes',
    name: 'reportes',
    component: () => import('../views/gestion/ReportesView.vue'),
    meta: { requiresAuth: true }
  },


]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('beremiac_token')
  const isAuth = !!token
  if (to.meta.requiresAuth && !isAuth) next('/login')
  else if (to.meta.guestOnly && isAuth) next('/dashboard')
  else next()
})

export default router
