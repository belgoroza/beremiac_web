<!-- beremiac_front/src/views/dashboard/DashboardView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <!-- Bienvenida -->
      <div class="card p-6 bg-gradient-to-r from-brand-600 to-brand-700 text-white">
        <h1 class="text-2xl font-bold mb-1">¡Hola, {{ authStore.userName }}! 👋</h1>
        <p class="text-brand-100">Bienvenido al sistema de gestión Beremiac</p>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-ink-500">Permisos activos</span>
            <KeyIcon class="w-5 h-5 text-brand-600" />
          </div>
          <p class="text-3xl font-bold text-ink-900">{{ authStore.permissions.length }}</p>
        </div>

        <div class="card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-ink-500">Tu rol</span>
            <ShieldCheckIcon class="w-5 h-5 text-brand-600" />
          </div>
          <p class="text-lg font-bold text-ink-900 capitalize">{{ authStore.userRole }}</p>
        </div>

        <div class="card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-ink-500">Email</span>
            <EnvelopeIcon class="w-5 h-5 text-brand-600" />
          </div>
          <p class="text-sm font-medium text-ink-900 truncate">{{ authStore.user?.email }}</p>
        </div>

        <div class="card p-5">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-ink-500">Estado</span>
            <CheckCircleIcon class="w-5 h-5 text-brand-600" />
          </div>
          <p class="text-sm font-bold text-brand-600">● En línea</p>
        </div>
      </div>

      <!-- Permisos -->
      <div class="card p-6">
        <h2 class="text-lg font-semibold text-ink-900 mb-4">Permisos asignados a tu rol</h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="perm in authStore.permissions"
            :key="perm"
            class="inline-flex items-center px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-mono border border-brand-200"
          >
            {{ perm }}
          </span>
        </div>
      </div>

      <!-- Próximos módulos -->
      <div class="card p-6">
        <h2 class="text-lg font-semibold text-ink-900 mb-4">Módulos próximos</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div v-for="m in modules" :key="m.name" class="p-4 rounded-lg border border-ink-200 bg-ink-50 flex items-center gap-3">
            <component :is="m.icon" class="w-6 h-6 text-ink-400" />
            <div>
              <p class="text-sm font-medium text-ink-900">{{ m.name }}</p>
              <p class="text-xs text-ink-500">{{ m.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { useAuthStore } from '../../stores/auth'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import {
  KeyIcon, ShieldCheckIcon, EnvelopeIcon, CheckCircleIcon,
  UsersIcon, BuildingOfficeIcon, ClipboardDocumentListIcon,
  DocumentChartBarIcon, BeakerIcon, LockClosedIcon,
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()

const modules = [
  { name: 'Usuarios', desc: 'CRUD + Auth', icon: UsersIcon },
  { name: 'Roles y Permisos', desc: 'RBAC', icon: LockClosedIcon },
  { name: 'Prestadores', desc: 'Instituciones', icon: BuildingOfficeIcon },
  { name: 'Especialidades', desc: 'Catálogo', icon: BeakerIcon },
  { name: 'Gestión', desc: 'Pacientes', icon: ClipboardDocumentListIcon },
  { name: 'Reportes', desc: 'PDF/Excel', icon: DocumentChartBarIcon },
]
</script>
