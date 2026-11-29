<!-- beremiac_front/src/views/gestion/GestionView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-ink-900">Gestión de Pacientes</h1>
          <p class="text-sm text-ink-500 mt-1">Referencias y derivaciones médicas</p>
        </div>
        <button v-can="'gestion.create'" @click="openCreate" class="btn-primary">
          <PlusIcon class="w-5 h-5" />
          Nueva gestión
        </button>
      </div>

      <!-- KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="card p-4">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-medium text-ink-500 uppercase">Total</span>
            <ClipboardDocumentListIcon class="w-4 h-4 text-ink-400" />
          </div>
          <p class="text-2xl font-bold text-ink-900">{{ stats.total?.toLocaleString() || 0 }}</p>
        </div>
        <div class="card p-4 border-amber-200">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-medium text-amber-700 uppercase">Pendientes</span>
            <ClockIcon class="w-4 h-4 text-amber-500" />
          </div>
          <p class="text-2xl font-bold text-amber-700">{{ stats.PENDIENTE?.toLocaleString() || 0 }}</p>
        </div>
        <div class="card p-4 border-brand-200">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-medium text-brand-700 uppercase">Aprobadas</span>
            <CheckCircleIcon class="w-4 h-4 text-brand-500" />
          </div>
          <p class="text-2xl font-bold text-brand-700">{{ stats.APROBADO?.toLocaleString() || 0 }}</p>
        </div>
        <div class="card p-4 border-red-200">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-medium text-red-700 uppercase">Rechazadas</span>
            <XCircleIcon class="w-4 h-4 text-red-500" />
          </div>
          <p class="text-2xl font-bold text-red-700">{{ stats.RECHAZADO?.toLocaleString() || 0 }}</p>
        </div>
        <div class="card p-4 border-ink-300">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-medium text-ink-600 uppercase">Anuladas</span>
            <NoSymbolIcon class="w-4 h-4 text-ink-500" />
          </div>
          <p class="text-2xl font-bold text-ink-600">{{ (stats.ANULADO + stats.ELIMINADO)?.toLocaleString() || 0 }}</p>
        </div>
      </div>

      <!-- Filtros -->
      <div class="card p-4">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
            <input
              v-model="filters.search"
              @input="debouncedSearch"
              type="text"
              placeholder="Buscar por cédula, nombre..."
              class="input-field pl-10"
            />
          </div>
          <select v-model="filters.estado" @change="applyFilters" class="input-field">
            <option value="">Todos los estados</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="EN_TRAMITE">En trámite</option>
            <option value="APROBADO">Aprobado</option>
            <option value="RECHAZADO">Rechazado</option>
            <option value="ANULADO">Anulado</option>
          </select>
          <select v-model="filters.mes" @change="applyFilters" class="input-field">
            <option value="">Todos los meses</option>
            <option v-for="(m, idx) in meses" :key="m" :value="String(idx+1).padStart(2,'0')">{{ m }}</option>
          </select>
          <select v-model="filters.anio" @change="applyFilters" class="input-field">
            <option value="">Todos los años</option>
            <option v-for="a in aniosDisponibles" :key="a" :value="a">{{ a }}</option>
          </select>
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
          <p class="text-ink-500">Cargando gestiones...</p>
        </div>

        <div v-else-if="!hasActiveFilters" class="p-12 text-center">
          <MagnifyingGlassIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
          <p class="text-ink-500 font-medium">Busca una gestión para comenzar</p>
          <p class="text-sm text-ink-400 mt-1">Usa el buscador o los filtros para encontrar gestiones</p>
        </div>


        <div v-else-if="gestiones.length === 0" class="p-12 text-center">
          <ClipboardDocumentListIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
          <p class="text-ink-500">No hay gestiones que coincidan con los filtros</p>
        </div>

        <table v-else class="min-w-full divide-y divide-ink-200">
          <thead class="bg-ink-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Caso</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Paciente</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Diagnóstico</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Destino</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Estado</th>
              <th class="px-4 py-3 text-right text-xs font-semibold text-ink-600 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100 bg-white">
            <tr
              v-for="g in gestiones"
              :key="g.id"
              @click="openDetail(g)"
              class="hover:bg-ink-50 transition cursor-pointer"
            >
              <td class="px-4 py-3">
                <div class="text-sm font-mono font-semibold text-ink-900">#{{ g.id }}</div>
                <div class="text-xs text-ink-500">{{ g.fecha_solicitud }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="text-sm font-medium text-ink-900">{{ g.apellidos_pcte }} {{ g.nombres_pcte }}</div>
                <div class="text-xs text-ink-500 font-mono">{{ g.documento_pcte }} · {{ g.edad1_pcte }} {{ g.edad2_pcte }}</div>
              </td>
              <td class="px-4 py-3 max-w-xs">
                <div class="text-sm text-ink-900 truncate" :title="g.diagnostico">{{ g.diagnostico }}</div>
                <div class="text-xs text-ink-500 font-mono">{{ g.cie10 }}</div>
              </td>
              <td class="px-4 py-3 max-w-xs">
                <div class="text-sm text-ink-900 truncate" :title="g.prestador_destino">{{ g.prestador_destino || '—' }}</div>
                <div class="text-xs text-ink-500">{{ g.especialidad_destino || '—' }}</div>
              </td>
              <td class="px-4 py-3">
                <span :class="estadoBadge(g.estado)" class="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium">
                  {{ estadoLabel(g.estado) }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <button @click.stop="openDetail(g)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-600" title="Ver detalle">
                  <EyeIcon class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Paginación -->
        <div v-if="!loading && gestiones.length > 0" class="px-6 py-4 border-t border-ink-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p class="text-sm text-ink-500">
            Mostrando {{ gestiones.length }} de {{ pagination.total.toLocaleString() }} gestiones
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

    <!-- Componentes modales -->
    <GestionWizard :show="showWizard" :gestion-id="editingId" @close="showWizard = false" @saved="onSaved" />
    <GestionDetail :show="showDetail" :gestion-id="selectedId" @close="showDetail = false" @updated="onSaved" />
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api from '../../services/api'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import GestionWizard from '../../components/GestionWizard.vue'
import GestionDetail from '../../components/GestionDetail.vue'
import {
  PlusIcon, MagnifyingGlassIcon, ArrowPathIcon,
  ClipboardDocumentListIcon, ClockIcon, CheckCircleIcon,
  XCircleIcon, NoSymbolIcon, EyeIcon,
} from '@heroicons/vue/24/outline'

const gestiones = ref([])
const stats = ref({})
const loading = ref(true)
const showWizard = ref(false)
const showDetail = ref(false)
const editingId = ref(null)
const selectedId = ref(null)

const filters = reactive({
  search: '',
  estado: '',
  mes: '',
  anio: '',
  fecha_desde: '',
  fecha_hasta: '',
})

const pagination = reactive({
  page: 1,
  perPage: 20,
  total: 0,
  totalPages: 1,
})

const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const aniosDisponibles = computed(() => {
  const current = new Date().getFullYear()
  return [current, current - 1, current - 2, current - 3]
})

let debounceTimer
const debouncedSearch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => { pagination.page = 1; loadGestiones() }, 400)
}

const applyFilters = () => { pagination.page = 1; loadGestiones() }

const resetFilters = () => {
  Object.assign(filters, { search: '', estado: '', mes: '', anio: '', fecha_desde: '', fecha_hasta: '' })
  pagination.page = 1
  loadGestiones()
}

// Reemplazar loadGestiones completo
const loadGestiones = async () => {
  if (!hasActiveFilters.value) {
    gestiones.value = []
    pagination.total = 0
    pagination.totalPages = 1
    pagination.page = 1
    loading.value = false
    return
  }

  loading.value = true
  try {
    const params = {
      page: pagination.page,
      per_page: pagination.perPage,
    }
    if (filters.search) params.search = filters.search
    if (filters.estado) params.estado = filters.estado
    if (filters.mes) params.mes = filters.mes
    if (filters.anio) params.anio = filters.anio
    if (filters.fecha_desde) params.fecha_desde = filters.fecha_desde
    if (filters.fecha_hasta) params.fecha_hasta = filters.fecha_hasta

    const { data } = await api.get('/gestion', { params })
    gestiones.value = data.data.data
    Object.assign(pagination, {
      total: data.data.total,
      totalPages: data.data.totalPages,
      page: data.data.page,
    })
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// Agregar computed
const hasActiveFilters = computed(() => {
  return !!(filters.search || filters.estado || filters.mes || filters.anio || filters.fecha_desde || filters.fecha_hasta)
})

// Cambiar onMounted
onMounted(() => {
  loadStats()
  // NO cargar gestiones al inicio
})

const loadStats = async () => {
  try {
    const { data } = await api.get('/gestion/stats', { params: filters.anio ? { anio: filters.anio } : {} })
    stats.value = data.data
  } catch (e) { console.error(e) }
}

const changePage = (p) => { pagination.page = p; loadGestiones() }
const openCreate = () => { editingId.value = null; showWizard.value = true }
const openDetail = (g) => { selectedId.value = g.id; showDetail.value = true }
const onSaved = () => { loadGestiones(); loadStats() }

const estadoBadge = (estado) => ({
  'PENDIENTE': 'bg-amber-50 text-amber-700 border border-amber-200',
  'EN_TRAMITE': 'bg-blue-50 text-blue-700 border border-blue-200',
  'APROBADO': 'bg-brand-50 text-brand-700 border border-brand-200',
  'RECHAZADO': 'bg-red-50 text-red-700 border border-red-200',
  'ANULADO': 'bg-ink-100 text-ink-600 border border-ink-200',
  'ELIMINADO': 'bg-ink-100 text-ink-600 border border-ink-200',
}[estado] || 'bg-ink-100 text-ink-600')

const estadoLabel = (estado) => ({
  'PENDIENTE': 'Pendiente',
  'EN_TRAMITE': 'En trámite',
  'APROBADO': 'Aprobado',
  'RECHAZADO': 'Rechazado',
  'ANULADO': 'Anulado',
  'ELIMINADO': 'Eliminado',
}[estado] || estado)


</script>

