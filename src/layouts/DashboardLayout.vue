<!-- beremiac_front/src/layouts/DashboardLayout.vue -->
<template>
  <div class="min-h-screen bg-ink-50">
    <!-- Topbar -->
    <header class="bg-white border-b border-ink-200 sticky top-0 z-30">
      <div class="flex items-center justify-between h-16 px-6">
        <div class="flex items-center gap-3">
          <div class="flex items-center justify-center w-9 h-9 rounded-lg bg-brand-600">
            <HeartIcon class="w-5 h-5 text-white" />
          </div>
          <span class="text-lg font-bold text-ink-900">BEREMIAC</span>
        </div>

        <div class="flex items-center gap-4">
          <span class="hidden sm:block text-sm text-ink-500">
            {{ authStore.userRole }}
          </span>
          <div class="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center">
            <span class="text-sm font-semibold text-brand-700">{{ authStore.userInitials }}</span>
          </div>
          <button
            @click="authStore.logout"
            class="p-2 rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-700 transition"
            title="Cerrar sesión"
          >
            <ArrowRightOnRectangleIcon class="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>

    <!-- Main -->
    <main class="p-6">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/auth'
import { HeartIcon, ArrowRightOnRectangleIcon } from '@heroicons/vue/24/outline'

const authStore = useAuthStore()
</script>
