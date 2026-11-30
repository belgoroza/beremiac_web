<!-- beremiac_front/src/layouts/DashboardLayout.vue -->
<template>
  <div class="min-h-screen bg-ink-50">
    <!-- Overlay móvil (solo visible cuando el menú está abierto) -->
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="mobileMenuOpen"
        class="fixed inset-0 z-40 bg-ink-900/60 backdrop-blur-sm lg:hidden"
        @click="mobileMenuOpen = false"
      />
    </Transition>

    <!-- Sidebar móvil (drawer deslizante) -->
    <Transition
      enter-active-class="transition-transform duration-300 ease-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-transform duration-200 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <aside
        v-if="mobileMenuOpen"
        class="fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-ink-200 shadow-2xl lg:hidden"
      >
        <div class="flex flex-col h-full">
          <!-- Header del drawer móvil -->
          <div class="flex items-center justify-between h-16 px-5 border-b border-ink-200">
            <div class="flex items-center gap-3">
              <div class="flex items-center justify-center w-9 h-9 rounded-lg bg-brand-600">
                <HeartIcon class="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 class="text-base font-bold text-ink-900">Gestión de Red</h1>
                <p class="text-[10px] text-ink-500 tracking-wider">HGDZ</p>
              </div>
            </div>
            <button
              @click="mobileMenuOpen = false"
              class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 transition"
              aria-label="Cerrar menú"
            >
              <XMarkIcon class="w-5 h-5" />
            </button>
          </div>

          <!-- Navegación móvil -->
          <nav class="flex-1 overflow-y-auto p-4 space-y-1">
            <RouterLink
              v-for="item in menu"
              :key="item.path"
              :to="item.path"
              @click="mobileMenuOpen = false"
              class="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium text-ink-700 hover:bg-ink-50 transition"
              active-class="!bg-brand-50 !text-brand-700"
            >
              <component :is="item.icon" class="w-5 h-5" />
              {{ item.name }}
            </RouterLink>
          </nav>

          <!-- Footer del drawer: info de usuario -->
          <div class="border-t border-ink-200 p-4 bg-ink-50">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                <span class="text-sm font-semibold text-brand-700">{{ authStore.userInitials }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-ink-900 truncate">{{ authStore.userName }}</p>
                <p class="text-xs text-ink-500 capitalize truncate">{{ authStore.userRole }}</p>
              </div>
              <button
                @click="handleLogout"
                class="p-2 rounded-lg text-ink-500 hover:bg-ink-100 transition"
                title="Cerrar sesión"
              >
                <ArrowRightOnRectangleIcon class="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </Transition>

    <!-- Sidebar desktop (fijo, siempre visible en lg+) -->
    <aside class="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 bg-white border-r border-ink-200">
      <div class="flex items-center gap-3 h-16 px-6 border-b border-ink-200">
        <div class="flex items-center justify-center w-9 h-9 rounded-lg bg-brand-600">
          <HeartIcon class="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 class="text-base font-bold text-ink-900">Gestión de Red</h1>
          <p class="text-[10px] text-ink-500 tracking-wider">HGDZ</p>
        </div>
      </div>
      <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
        <RouterLink
          v-for="item in menu"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ink-700 hover:bg-ink-50 transition"
          active-class="!bg-brand-50 !text-brand-700"
        >
          <component :is="item.icon" class="w-5 h-5" />
          {{ item.name }}
        </RouterLink>
      </nav>
    </aside>

    <!-- Layout principal -->
    <div class="lg:pl-64 flex flex-col min-h-screen">
      <!-- Header (sticky) -->
      <header class="bg-white border-b border-ink-200 sticky top-0 z-30">
        <div class="flex items-center justify-between h-16 px-4 sm:px-6">
          <!-- Izquierda: hamburguesa (móvil) + título -->
          <div class="flex items-center gap-3">
            <button
              @click="mobileMenuOpen = true"
              class="lg:hidden p-2 rounded-lg text-ink-500 hover:bg-ink-100 transition"
              aria-label="Abrir menú"
            >
              <Bars3Icon class="w-6 h-6" />
            </button>
            <div class="lg:hidden flex items-center gap-2">
              <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-600">
                <HeartIcon class="w-4 h-4 text-white" />
              </div>
              <span class="font-bold text-ink-900">Gestión de Red</span>
            </div>
            <!-- Breadcrumb en desktop -->
            <div class="hidden lg:flex items-center gap-2 text-sm text-ink-500">
              <HomeIcon class="w-4 h-4" />
              <ChevronRightIcon class="w-3 h-3" />
              <span class="text-ink-900 font-medium">{{ currentRouteName }}</span>
            </div>
          </div>

          <!-- Derecha: usuario + logout -->
          <div class="flex items-center gap-2 sm:gap-4">
            <div class="hidden sm:flex flex-col items-end">
              <span class="text-sm font-medium text-ink-900">{{ authStore.userName }}</span>
              <span class="text-xs text-ink-500 capitalize">{{ authStore.userRole }}</span>
            </div>
            <div class="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
              <span class="text-sm font-semibold text-brand-700">{{ authStore.userInitials }}</span>
            </div>
            <button
              @click="handleLogout"
              class="p-2 rounded-lg text-ink-500 hover:bg-ink-100 transition"
              title="Cerrar sesión"
            >
              <ArrowRightOnRectangleIcon class="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <!-- Contenido principal -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8">
        <slot />
      </main>

      <!-- Footer compacto -->
      <footer class="border-t border-ink-200 bg-white px-4 sm:px-6 py-3">
        <p class="text-xs text-ink-500 text-center">
          © {{ new Date().getFullYear() }} GESTIÓN DE RED · Hospital General Dr. Gustavo Domínguez Zambrano
        </p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import {
  HeartIcon,
  ArrowRightOnRectangleIcon,
  UsersIcon,
  HomeIcon,
  BuildingOfficeIcon,
  BeakerIcon,
  ClipboardDocumentListIcon,
  DocumentChartBarIcon,
  LockClosedIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronRightIcon,
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

const mobileMenuOpen = ref(false)

const menu = [
  { name: 'Inicio', path: '/dashboard', icon: HomeIcon },
  { name: 'Gestión', path: '/dashboard/gestion', icon: ClipboardDocumentListIcon },
  { name: 'Usuarios', path: '/dashboard/users', icon: UsersIcon },
  { name: 'Roles', path: '/dashboard/roles', icon: LockClosedIcon },
  { name: 'Prestadores', path: '/dashboard/prestadores', icon: BuildingOfficeIcon },
  { name: 'Especialidades', path: '/dashboard/especialidades', icon: BeakerIcon },
  { name: 'Reportes', path: '/dashboard/reportes', icon: DocumentChartBarIcon },
  { name: 'Bitácora', path: '/dashboard/bitacora', icon: ClipboardDocumentListIcon },
]

const currentRouteName = computed(() => {
  const current = menu.find((m) => m.path === route.path)
  return current?.name || 'Inicio'
})

const handleLogout = () => {
  mobileMenuOpen.value = false
  authStore.logout()
}
</script>
