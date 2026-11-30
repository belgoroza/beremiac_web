<!-- beremiac_front/src/views/auth/ReportVerifyView.vue -->
<template>
  <div class="min-h-screen bg-gradient-to-br from-ink-50 to-ink-100 flex items-center justify-center p-4">
    <div class="w-full max-w-2xl">
      <!-- Loading -->
      <div v-if="loading" class="card p-12 text-center">
        <ArrowPathIcon class="w-12 h-12 mx-auto animate-spin text-brand-600 mb-4" />
        <p class="text-lg font-medium text-ink-700">Verificando autenticidad del reporte...</p>
      </div>

      <!-- Resultado -->
      <div v-else class="card overflow-hidden">
        <!-- Header -->
        <div :class="result.valid ? 'bg-brand-600' : 'bg-red-600'" class="px-6 py-8 text-white text-center">
          <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 mb-4">
            <CheckCircleIcon v-if="result.valid" class="w-12 h-12" />
            <XCircleIcon v-else class="w-12 h-12" />
          </div>
          <h1 class="text-3xl font-bold mb-2">
            {{ result.valid ? 'Reporte Auténtico' : 'Reporte No Válido' }}
          </h1>
          <p class="text-white/90">
            {{ result.valid ? 'La firma de integridad es correcta' : result.reason || 'No se pudo verificar el reporte' }}
          </p>
        </div>

        <!-- Detalles del reporte -->
        <div v-if="result.valid && result.report" class="p-6 space-y-4">
          <h2 class="text-lg font-semibold text-ink-900 border-b border-ink-200 pb-2">Detalles del Reporte</h2>
          
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-medium text-ink-500 uppercase tracking-wide">Identificador</p>
              <p class="text-sm font-mono text-ink-900 mt-1">{{ result.report.reporte_id }}</p>
            </div>
            <div>
              <p class="text-xs font-medium text-ink-500 uppercase tracking-wide">Generado por</p>
              <p class="text-sm text-ink-900 mt-1">{{ result.report.usuario }}</p>
            </div>
            <div>
              <p class="text-xs font-medium text-ink-500 uppercase tracking-wide">Fecha y hora</p>
              <p class="text-sm text-ink-900 mt-1">{{ formatDate(result.report.fecha_generacion) }}</p>
            </div>
            <div>
              <p class="text-xs font-medium text-ink-500 uppercase tracking-wide">Total de registros</p>
              <p class="text-sm text-ink-900 mt-1">{{ result.report.total.toLocaleString() }}</p>
            </div>
            <div>
              <p class="text-xs font-medium text-ink-500 uppercase tracking-wide">Estado</p>
              <p class="text-sm text-ink-900 mt-1">{{ result.report.estado }}</p>
            </div>
            <div>
              <p class="text-xs font-medium text-ink-500 uppercase tracking-wide">Periodo</p>
              <p class="text-sm text-ink-900 mt-1">{{ result.report.periodo }}</p>
            </div>
          </div>

          <!-- Filtros aplicados -->
          <div v-if="result.report.filtros && Object.keys(result.report.filtros).length > 0" class="mt-6">
            <h3 class="text-sm font-semibold text-ink-900 mb-3">Filtros Aplicados</h3>
            <div class="bg-ink-50 rounded-lg p-4 space-y-2">
              <div v-for="(value, key) in result.report.filtros" :key="key" class="flex items-start gap-2">
                <span class="text-xs font-medium text-ink-600 uppercase min-w-[120px]">{{ formatKey(key) }}:</span>
                <span class="text-sm text-ink-900">{{ formatValue(value) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 bg-ink-50 border-t border-ink-200 text-center">
          <p class="text-xs text-ink-500">
            Sistema de Verificación BEREMIAC · Hospital General Dr. Gustavo Domínguez Zambrano
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../../services/api'
import { ArrowPathIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/vue/24/outline'

const route = useRoute()
const loading = ref(true)
const result = ref({ valid: false, reason: '', report: null })

const verifyReport = async () => {
  loading.value = true
  try {
    const id = route.query.id
    const firma = route.query.firma

    if (!id || !firma) {
      result.value = { valid: false, reason: 'Parámetros de verificación faltantes', report: null }
      return
    }

    const { data } = await api.get('/reportes/verify', {
      params: { id, firma },
      metadata: { silent: true }
    })

    result.value = data.data
  } catch (e) {
    console.error(e)
    result.value = { valid: false, reason: 'Error al conectar con el servidor', report: null }
  } finally {
    loading.value = false
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' })
}

const formatKey = (key) => {
  const map = { fecha_desde: 'Desde', fecha_hasta: 'Hasta', estado: 'Estado', mes: 'Mes', anio: 'Año', creador_por: 'Creador', limit: 'Límite' }
  return map[key] || key
}

const formatValue = (value) => {
  if (value === null || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  return String(value)
}

onMounted(verifyReport)
</script>

