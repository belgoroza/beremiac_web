<!-- beremiac_front/src/views/gestion/BitacoraView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-ink-900">Bitácora Global</h1>
          <p class="text-sm text-ink-500 mt-1">Historial completo de incidencias de todas las gestiones</p>
        </div>
      </div>

      <!-- KPIs -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="card p-4">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-medium text-ink-500 uppercase">Total registros</span>
            <ClipboardDocumentListIcon class="w-4 h-4 text-ink-400" />
          </div>
          <p class="text-2xl font-bold text-ink-900">{{ stats.total?.toLocaleString() || 0 }}</p>
        </div>
        <div class="card p-4 border-brand-200">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-medium text-brand-700 uppercase">Últimas 24h</span>
            <ClockIcon class="w-4 h-4 text-brand-500" />
          </div>
          <p class="text-2xl font-bold text-brand-700">{{ stats.hoy || 0 }}</p>
        </div>
        <div class="card p-4 border-blue-200">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-medium text-blue-700 uppercase">Última semana</span>
            <CalendarIcon class="w-4 h-4 text-blue-500" />
          </div>
          <p class="text-2xl font-bold text-blue-700">{{ stats.semana || 0 }}</p>
        </div>
      </div>

      <!-- Filtros -->
      <div class="card p-4">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="relative lg:col-span-2">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
            <input
              v-model="filters.search"
              @input="debouncedSearch"
              type="text"
              placeholder="Buscar en el comentario..."
              class="input-field pl-10"
            />
          </div>
          <select v-model="filters.usuario" @change="applyFilters" class="input-field">
            <option value="">Todos los usuarios</option>
            <option v-for="u in usuarios" :key="u" :value="u">{{ u }}</option>
          </select>
          <input v-model="filters.gestion_id" @input="debouncedSearch" type="number" placeholder="ID gestión..." class="input-field" />
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
          <div class="flex gap-2 items-center">
            <label class="text-xs font-medium text-ink-600 w-20">Desde:</label>
            <input v-model="filters.fecha_desde" @change="applyFilters" type="date" class="input-field" />
          </div>
          <div class="flex gap-2 items-center">
            <label class="text-xs font-medium text-ink-600 w-20">Hasta:</label>
            <input v-model="filters.fecha_hasta" @change="applyFilters" type="date" class="input-field" />
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-3 pt-3 border-t border-ink-200">
          <button @click="resetFilters" class="px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-100 rounded-lg">
            Limpiar filtros
          </button>
        </div>
      </div>

      <!-- Tabla -->
      <div class="card overflow-hidden">
        <div v-if="loading" class="p-12 text-center">
          <ArrowPathIcon class="w-8 h-8 mx-auto animate-spin text-brand-600 mb-2" />
          <p class="text-ink-500">Cargando bitácora...</p>
        </div>

        <div v-else-if="registros.length === 0" class="p-12 text-center">
          <ClipboardDocumentListIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
          <p class="text-ink-500">No hay registros que coincidan con los filtros</p>
        </div>

        <table v-else class="min-w-full divide-y divide-ink-200">
          <thead class="bg-ink-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Fecha</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Gestión</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Paciente</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Comentario</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Usuario</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100 bg-white">
            <tr v-for="r in registros" :key="r.id" class="hover:bg-ink-50 transition">
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="text-sm text-ink-900">{{ formatDate(r.created_at) }}</div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="text-sm font-mono font-semibold text-brand-600">#{{ r.id_gestion }}</div>
                <span :class="estadoBadge(r.gestion_estado)" class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium mt-1">
                  {{ estadoLabel(r.gestion_estado) }}
                </span>
              </td>
              <td class="px-4 py-3 max-w-xs">
                <div class="text-sm text-ink-900 truncate" :title="r.documento_nombre">{{ r.documento_nombre || '—' }}</div>
              </td>
              <td class="px-4 py-3">
                <p class="text-sm text-ink-700 whitespace-pre-wrap">{{ r.comentario }}</p>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                    <span class="text-xs font-semibold text-brand-700">{{ initials(r.created_by) }}</span>
                  </div>
                  <span class="text-sm text-ink-700">{{ r.created_by }}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="!loading && registros.length > 0" class="px-6 py-4 border-t border-ink-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p class="text-sm text-ink-500">
            Mostrando {{ registros.length }} de {{ pagination.total.toLocaleString() }} registros
          </p>
          <div class="flex items-center gap-2">
            <button :disabled="pagination.page <= 1" @click="changePage(1)" class="px-3 py-1 text-sm rounded border border-ink-200 hover:bg-ink-50 disabled:opacity-40">«</button>
            <button :disabled="pagination.page <= 1" @click="changePage(pagination.page - 1)" class="px-3 py-1 text-sm rounded border border-ink-200 hover:bg-ink-50 disabled:opacity-40">Anterior</button>
            <span class="text-sm text-ink-600">Página {{ pagination.page }} de {{ pagination.totalPages }}</span>
            <button :disabled="pagination.page >= pagination.totalPages" @click="changePage(pagination.page + 1)" class="px-3 py-1 text-sm rounded border border-ink-200 hover:bg-ink-50 disabled:opacity-40">Siguiente</button>
            <button :disabled="pagination.page >= pagination.totalPages" @click="changePage(pagination.totalPages)" class="px-3 py-1 text-sm rounded border border-ink-200 hover:bg-ink-50 disabled:opacity-40">»</button>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../../services/api'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import {
  MagnifyingGlassIcon, ArrowPathIcon, ClipboardDocumentListIcon,
  ClockIcon, CalendarIcon,
} from '@heroicons/vue/24/outline'

const registros = ref([])
const usuarios = ref([])
const stats = ref({})
const loading = ref(false)

const filters = reactive({
  search: '',
  usuario: '',
  gestion_id: '',
  fecha_desde: '',
  fecha_hasta: '',
})

const pagination = reactive({ page: 1, perPage: 30, total: 0, totalPages: 1 })

let debounceTimer
const debouncedSearch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => { pagination.page = 1; loadBitacora() }, 400)
}

const applyFilters = () => { pagination.page = 1; loadBitacora() }
const resetFilters = () => {
  Object.assign(filters, { search: '', usuario: '', gestion_id: '', fecha_desde: '', fecha_hasta: '' })
  pagination.page = 1
  loadBitacora()
}

const loadBitacora = async () => {
  loading.value = true
  try {
    const params = { page: pagination.page, per_page: pagination.perPage }
    if (filters.search) params.search = filters.search
    if (filters.usuario) params.usuario = filters.usuario
    if (filters.gestion_id) params.gestion_id = filters.gestion_id
    if (filters.fecha_desde) params.fecha_desde = filters.fecha_desde
    if (filters.fecha_hasta) params.fecha_hasta = filters.fecha_hasta

    const { data } = await api.get('/bitacora', { params })
    registros.value = data.data.data
    Object.assign(pagination, {
      total: data.data.total,
      totalPages: data.data.totalPages,
      page: data.data.page,
    })
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadUsuarios = async () => {
  try {
    const { data } = await api.get('/bitacora/usuarios')
    usuarios.value = data.data
  } catch (e) { console.error(e) }
}

const loadStats = async () => {
  try {
    const { data } = await api.get('/bitacora/stats')
    stats.value = data.data
  } catch (e) { console.error(e) }
}

const changePage = (p) => { pagination.page = p; loadBitacora() }

const formatDate = (d) => new Date(d).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' })
const initials = (name) => (name || '?').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()

const estadoBadge = (estado) => ({
  'PENDIENTE': 'bg-amber-50 text-amber-700 border border-amber-200',
  'EN_TRAMITE': 'bg-blue-50 text-blue-700 border border-blue-200',
  'APROBADO': 'bg-brand-50 text-brand-700 border border-brand-200',
  'RECHAZADO': 'bg-red-50 text-red-700 border border-red-200',
  'ANULADO': 'bg-ink-100 text-ink-600 border border-ink-200',
}[estado] || 'bg-ink-100 text-ink-600')

const estadoLabel = (estado) => ({
  'PENDIENTE': 'Pendiente',
  'EN_TRAMITE': 'En trámite',
  'APROBADO': 'Aprobado',
  'RECHAZADO': 'Rechazado',
  'ANULADO': 'Anulado',
}[estado] || estado)

onMounted(() => {
  loadBitacora()
  loadUsuarios()
  loadStats()
})
</script>
