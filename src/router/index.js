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
  {
    path: '/forgot-password',
    name: 'forgot-password',
    component: () => import('../views/auth/ForgotPasswordView.vue'),
    meta: { public: true }
  },
  {
    path: '/reset-password',
    name: 'reset-password',
    component: () => import('../views/auth/ResetPasswordView.vue'),
    meta: { public: true }
  },
  {
    path: '/report-verify',
    name: 'report-verify',
    component: () => import('../views/auth/ReportVerifyView.vue'),
    meta: { public: true }
  },


]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('beremiac_token')
  const isAuth = !!token

  // Rutas públicas absolutas (auth recovery NUNCA redirige)
  const recoveryRoutes = ['reset-password', 'forgot-password']
  if (recoveryRoutes.includes(to.name)) return next()

  if (to.meta.public) return next()
  if (to.meta.requiresAuth && !isAuth) return next('/login')
  if (to.meta.guestOnly && isAuth) return next('/dashboard')
  next()
})

export default router
