<!-- beremiac_front/src/layouts/DashboardLayout.vue -->
<template>
  <div class="min-h-screen bg-ink-50 flex">
    <!-- Sidebar -->
    <aside class="hidden lg:flex lg:flex-col w-64 bg-white border-r border-ink-200">
      <div class="flex items-center gap-3 h-16 px-6 border-b border-ink-200">
        <div class="flex items-center justify-center w-9 h-9 rounded-lg bg-brand-600">
          <HeartIcon class="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 class="text-base font-bold text-ink-900">BEREMIAC</h1>
          <p class="text-[10px] text-ink-500 tracking-wider">GESTIÓN DE PACIENTES</p>
        </div>
      </div>

      <nav class="flex-1 p-4 space-y-1">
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

    <!-- Main -->
    <div class="flex-1 flex flex-col">
      <header class="bg-white border-b border-ink-200 sticky top-0 z-30">
        <div class="flex items-center justify-between h-16 px-6">
          <div class="lg:hidden flex items-center gap-3">
            <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-600">
              <HeartIcon class="w-4 h-4 text-white" />
            </div>
            <span class="font-bold text-ink-900">BEREMIAC</span>
          </div>
          <div class="ml-auto flex items-center gap-4">
            <span class="hidden sm:block text-sm text-ink-500">{{ authStore.userRole }}</span>
            <div class="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center">
              <span class="text-sm font-semibold text-brand-700">{{ authStore.userInitials }}</span>
            </div>
            <button @click="authStore.logout" class="p-2 rounded-lg text-ink-500 hover:bg-ink-100" title="Cerrar sesión">
              <ArrowRightOnRectangleIcon class="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
import { HeartIcon, ArrowRightOnRectangleIcon, UsersIcon, HomeIcon, BuildingOfficeIcon, BeakerIcon, ClipboardDocumentListIcon, DocumentChartBarIcon, LockClosedIcon } from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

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

</script>

