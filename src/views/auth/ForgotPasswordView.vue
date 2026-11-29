<!-- beremiac_front/src/views/auth/ForgotPasswordView.vue -->

<template>
  <AuthLayout>
    <div class="w-full">
      <!-- Encabezado -->
      <header class="mb-8 flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:gap-4">
        <div
          class="mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/15 sm:mb-0"
        >
          <EnvelopeIcon class="h-6 w-6" aria-hidden="true" />
        </div>

        <div>
          <h1 class="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Recuperar contraseña
          </h1>
          <p class="mt-1.5 text-sm leading-relaxed text-ink-500">
            Ingresa tu correo institucional y te enviaremos un enlace para restablecerla.
          </p>
        </div>
      </header>

      <!-- Mensaje de éxito -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-1 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="successMsg"
          role="status"
          aria-live="polite"
          class="mb-6 flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50/90 p-4 shadow-sm"
        >
          <CheckCircleIcon
            class="mt-0.5 h-5 w-5 shrink-0 text-brand-600"
            aria-hidden="true"
          />
          <div class="flex-1 text-sm">
            <p class="font-semibold text-brand-900">
              Correo enviado
            </p>
            <p class="mt-0.5 leading-5 text-brand-800">
              {{ successMsg }}
            </p>
          </div>
        </div>
      </Transition>

      <!-- Mensaje de error -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-1 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="errorMsg"
          role="alert"
          aria-live="assertive"
          class="mb-6 flex items-start gap-3 rounded-xl border border-red-200/80 bg-red-50/90 p-4 shadow-sm"
        >
          <ExclamationCircleIcon
            class="mt-0.5 h-5 w-5 shrink-0 text-red-600"
            aria-hidden="true"
          />
          <div class="flex-1 text-sm">
            <p class="font-semibold text-red-900">
              No se pudo enviar el enlace
            </p>
            <p class="mt-0.5 leading-5 text-red-700">
              {{ errorMsg }}
            </p>
          </div>
        </div>
      </Transition>

      <!-- Formulario -->
      <form class="space-y-5" @submit.prevent="handleSubmit">
        <div>
          <label
            for="email"
            class="mb-1.5 block text-sm font-semibold text-ink-700"
          >
            Correo electrónico
          </label>

          <div class="group relative">
            <EnvelopeIcon
              class="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400 transition-colors group-focus-within:text-brand-600"
              aria-hidden="true"
            />

            <input
              id="email"
              v-model.trim="email"
              type="email"
              name="email"
              required
              autofocus
              autocomplete="email"
              inputmode="email"
              placeholder="nombre@institucion.gob.ec"
              class="input-field h-12 w-full rounded-xl pl-11 pr-4 transition-shadow"
              :disabled="loading"
              :aria-invalid="!!errorMsg"
              @input="clearMessages"
            />
          </div>
        </div>

        <div class="pt-1">
          <button
            type="submit"
            class="btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold shadow-md shadow-brand-600/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-600/20 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 disabled:shadow-none"
            :disabled="loading || !email.trim()"
          >
            <ArrowPathIcon
              v-if="loading"
              class="h-5 w-5 animate-spin"
              aria-hidden="true"
            />
            <PaperAirplaneIcon
              v-else
              class="h-5 w-5"
              aria-hidden="true"
            />
            <span>
              {{ loading ? 'Enviando enlace...' : 'Enviar enlace' }}
            </span>
          </button>
        </div>
      </form>

      <!-- Nota informativa -->
      <div class="mt-8 border-t border-ink-100 pt-6">
        <div class="flex items-start gap-3 rounded-xl border border-brand-100/80 bg-brand-50/60 p-3.5">
          <ShieldCheckIcon
            class="mt-0.5 h-5 w-5 shrink-0 text-brand-700"
            aria-hidden="true"
          />
          <p class="text-xs leading-5 text-brand-800/90">
            Revisa tu bandeja de entrada o carpeta de correo no deseado. El enlace de recuperación tiene tiempo limitado.
          </p>
        </div>
      </div>

      <!-- Volver al login -->
      <div class="mt-6 text-center">
        <RouterLink
          to="/login"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline focus:outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <ArrowLeftIcon class="h-4 w-4" aria-hidden="true" />
          <span>Volver al inicio de sesión</span>
        </RouterLink>
      </div>
    </div>
  </AuthLayout>
</template>

<script setup>
import { ref } from 'vue'
import AuthLayout from '../../layouts/AuthLayout.vue'
import api from '../../services/api'
import {
  EnvelopeIcon,
  PaperAirplaneIcon,
  ArrowPathIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ShieldCheckIcon,
} from '@heroicons/vue/24/outline'

const email = ref('')
const loading = ref(false)
const successMsg = ref('')
const errorMsg = ref('')

const clearMessages = () => {
  if (errorMsg.value) errorMsg.value = ''
  if (successMsg.value) successMsg.value = ''
}

const handleSubmit = async () => {
  if (loading.value || !email.value.trim()) return

  loading.value = true
  successMsg.value = ''
  errorMsg.value = ''

  try {
    const { data } = await api.post('/auth/forgot-password', { email: email.value.trim() })
    successMsg.value = data.message || 'Te hemos enviado un enlace para restablecer tu contraseña.'
  } catch (e) {
    errorMsg.value = e.response?.data?.message || 'Error al enviar el correo de recuperación.'
  } finally {
    loading.value = false
  }
}
</script>