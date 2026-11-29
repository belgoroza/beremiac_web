<!-- beremiac_front/src/layouts/AuthLayout.vue -->
<template>
  <div class="min-h-screen flex">
    <!-- Panel izquierdo: Branding -->
    <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900">
      <!-- Patrón de fondo decorativo -->
      <div class="absolute inset-0 opacity-10">
        <svg class="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" stroke-width="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <!-- Contenido -->
      <div class="relative z-10 flex flex-col justify-between p-12 w-full">
        <!-- Logo -->
        <div class="flex items-center gap-3">
          <div class="flex items-center justify-center w-12 h-12 rounded-xl bg-white/20 backdrop-blur">
            <HeartIcon class="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 class="text-2xl font-bold text-white tracking-tight">GESTIÓN DE RED</h1>
            <p class="text-brand-100 text-xs tracking-wider">hospital General Dr. Gustavo dominguez Zambrano</p>
          </div>
        </div>

        <!-- Mensaje central -->
        <div class="max-w-md">
          <h2 class="text-4xl font-bold text-white leading-tight mb-4">
            Sistema integral de gestión y referencias médicas
          </h2>
          <p class="text-brand-100 text-lg leading-relaxed">
            Administra pacientes, referencias, derivaciones y reportes con la seguridad y trazabilidad que tu institución necesita.
          </p>

          <!-- Features -->
          <div class="mt-10 space-y-4">
            <div class="flex items-center gap-3 text-white">
              <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-white/20">
                <ShieldCheckIcon class="w-5 h-5" />
              </div>
              <span class="text-sm">Autenticación con roles y permisos granulares</span>
            </div>
            <div class="flex items-center gap-3 text-white">
              <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-white/20">
                <DocumentChartBarIcon class="w-5 h-5" />
              </div>
              <span class="text-sm">Bitácora completa de auditoría</span>
            </div>
            <div class="flex items-center gap-3 text-white">
              <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-white/20">
                <UsersIcon class="w-5 h-5" />
              </div>
              <span class="text-sm">Gestión multi-institución</span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <p class="text-brand-200 text-xs">
          © {{ new Date().getFullYear() }} Gestión de Red - HGDZ · Todos los derechos reservados
        </p>
      </div>
    </div>

    <!-- Panel derecho: Formulario -->
    <div class="flex-1 flex items-center justify-center p-6 lg:p-12 bg-white">
      <div class="w-full max-w-md">
        <!-- Logo mobile (solo en móvil) -->
        <div class="lg:hidden flex items-center gap-3 mb-4 mx-auto justify-center">
          <div class="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-600">
            <HeartIcon class="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-ink-900">GESTIÓN DE RED</h1>
            <p class="text-ink-500 text-xs tracking-wider">Hospital General Dr. Gustavo Dominguez Zambrano - Sto Dgo</p>
          </div>
        </div>
        <hr class="lg:hidden mb-6 border-ink-200" />
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
import { HeartIcon, ShieldCheckIcon, DocumentChartBarIcon, UsersIcon } from '@heroicons/vue/24/outline'
</script>
