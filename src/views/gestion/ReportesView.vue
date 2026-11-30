<!-- beremiac_front/src/views/gestion/ReportesView.vue -->
<!-- beremiac_front/src/views/gestion/ReportesView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <!-- Header con Indicador de Alcance -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-ink-900">Centro de Reportes</h1>
          <p class="text-sm text-ink-500 mt-1">Genera y exporta historiales de gestiones médicas</p>
        </div>
        <!-- Badge de Alcance -->
        <div :class="esAdmin ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-brand-50 text-brand-700 border-brand-200'" 
             class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium">
          <EyeIcon class="w-4 h-4" />
          {{ esAdmin ? 'Alcance: Global (Todo el sistema)' : 'Alcance: Solo mis registros' }}
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- COLUMNA IZQUIERDA: Filtros (Card Enterprise) -->
        <div class="lg:col-span-1 space-y-4">
          <div class="card p-5 shadow-sm border border-ink-100">
            <h3 class="text-sm font-semibold text-ink-900 mb-4 flex items-center gap-2">
              <FunnelIcon class="w-4 h-4 text-brand-600" />
              Configuración del Reporte
            </h3>
            
            <div class="space-y-4">
              <!-- Filtro por Usuario (Solo Admins) -->
              <div v-if="esAdmin">
                <label class="block text-xs font-semibold text-ink-600 mb-1.5 uppercase tracking-wide">Filtrar por Usuario</label>
                <div class="relative">
                  <UserIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                  <select v-model="filters.creador_por" @change="applyFilters" class="input-field pl-9 text-sm">
                    <option value="">🌐 Todos los usuarios</option>
                    <option v-for="u in usuarios" :key="u" :value="u">{{ u }}</option>
                  </select>
                </div>
              </div>

              <!-- Fechas -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-ink-600 mb-1.5 uppercase tracking-wide">Desde</label>
                  <input v-model="filters.fecha_desde" type="date" class="input-field text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-ink-600 mb-1.5 uppercase tracking-wide">Hasta</label>
                  <input v-model="filters.fecha_hasta" type="date" class="input-field text-sm" />
                </div>
              </div>

              <!-- Estado y Período -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-ink-600 mb-1.5 uppercase tracking-wide">Estado</label>
                  <select v-model="filters.estado" class="input-field text-sm">
                    <option value="">Todos</option>
                    <option value="PENDIENTE">Pendiente</option>
                    <option value="EN_TRAMITE">En trámite</option>
                    <option value="APROBADO">Aprobado</option>
                    <option value="RECHAZADO">Rechazado</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-ink-600 mb-1.5 uppercase tracking-wide">Año</label>
                  <select v-model="filters.anio" class="input-field text-sm">
                    <option value="">Todos</option>
                    <option v-for="a in aniosDisponibles" :key="a" :value="a">{{ a }}</option>
                  </select>
                </div>
              </div>

              <!-- Límite -->
              <div>
                <label class="block text-xs font-semibold text-ink-600 mb-1.5 uppercase tracking-wide">Límite de registros</label>
                <select v-model.number="filters.limit" class="input-field text-sm">
                  <option :value="100">100 registros</option>
                  <option :value="500">500 registros</option>
                  <option :value="1000">1,000 registros</option>
                  <option :value="5000">5,000 registros (Máx)</option>
                </select>
              </div>

              <!-- Acciones de Filtro -->
              <div class="pt-4 border-t border-ink-100 flex gap-2">
                <button @click="resetFilters" class="flex-1 px-3 py-2 text-sm font-medium text-ink-600 bg-ink-50 hover:bg-ink-100 rounded-lg transition">
                  Limpiar
                </button>
                <button @click="previewReport" :disabled="previewing" class="flex-1 px-3 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-60">
                  <MagnifyingGlassIcon v-if="!previewing" class="w-4 h-4" />
                  <ArrowPathIcon v-else class="w-4 h-4 animate-spin" />
                  {{ previewing ? 'Procesando...' : 'Vista Previa' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- COLUMNA DERECHA: Resultados y Exportación -->
        <div class="lg:col-span-2 space-y-4">
          
          <!-- KPIs del Reporte (Solo si hay datos) -->
          <div v-if="preview.length > 0" class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="card p-4 border-l-4 border-ink-400">
              <span class="text-xs font-medium text-ink-500 uppercase">Total</span>
              <p class="text-2xl font-bold text-ink-900 mt-1">{{ preview.length }}</p>
            </div>
            <div class="card p-4 border-l-4 border-brand-500">
              <span class="text-xs font-medium text-ink-500 uppercase">Aprobadas</span>
              <p class="text-2xl font-bold text-brand-700 mt-1">{{ countByEstado('APROBADO') }}</p>
            </div>
            <div class="card p-4 border-l-4 border-amber-500">
              <span class="text-xs font-medium text-ink-500 uppercase">Pendientes</span>
              <p class="text-2xl font-bold text-amber-700 mt-1">{{ countByEstado('PENDIENTE') }}</p>
            </div>
            <div class="card p-4 border-l-4 border-red-500">
              <span class="text-xs font-medium text-ink-500 uppercase">Rechazadas</span>
              <p class="text-2xl font-bold text-red-700 mt-1">{{ countByEstado('RECHAZADO') }}</p>
            </div>
          </div>

          <!-- Panel de Exportación (Enterprise) -->
          <div v-if="preview.length > 0" class="card p-5 bg-gradient-to-r from-ink-50 to-white border border-ink-200">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 class="text-sm font-semibold text-ink-900">Exportar Datos</h3>
                <p class="text-xs text-ink-500 mt-0.5">Los archivos incluirán la firma criptográfica de integridad.</p>
              </div>
              <div class="flex gap-3">
                <button v-can="'reports.export_pdf'" @click="exportPdf" :disabled="exportingPdf" 
                        class="px-4 py-2.5 text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                  <DocumentTextIcon class="w-5 h-5" />
                  {{ exportingPdf ? 'Generando PDF...' : 'Descargar PDF' }}
                </button>
                <button v-can="'reports.export_excel'" @click="exportExcel" :disabled="exportingExcel" 
                        class="px-4 py-2.5 text-sm font-semibold text-brand-700 bg-brand-50 border border-brand-200 rounded-lg hover:bg-brand-100 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                  <TableCellsIcon class="w-5 h-5" />
                  {{ exportingExcel ? 'Generando Excel...' : 'Descargar Excel' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Tabla de Vista Previa -->
          <div class="card overflow-hidden border border-ink-200">
            <div v-if="preview.length === 0 && !previewing" class="p-12 text-center">
              <DocumentChartBarIcon class="w-16 h-16 mx-auto text-ink-200 mb-4" />
              <p class="text-ink-500 font-medium">Configura los filtros y haz clic en "Vista Previa"</p>
              <p class="text-xs text-ink-400 mt-1">Los datos se cargarán aquí antes de la exportación</p>
            </div>
            
            <div v-else-if="previewing" class="p-12 text-center">
              <ArrowPathIcon class="w-8 h-8 mx-auto animate-spin text-brand-600 mb-2" />
              <p class="text-ink-500">Consultando base de datos...</p>
            </div>

            <div v-else class="overflow-x-auto">
              <table class="min-w-full divide-y divide-ink-200">
                <thead class="bg-ink-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">ID</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Fecha</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Paciente</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Diagnóstico</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Destino</th>
                    <th class="px-4 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Estado</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-ink-100 bg-white">
                  <tr v-for="r in preview.slice(0, 15)" :key="r.id" class="hover:bg-ink-50 transition">
                    <td class="px-4 py-3 text-sm font-mono text-ink-600">#{{ r.id }}</td>
                    <td class="px-4 py-3 text-sm text-ink-700">{{ r.fecha_solicitud }}</td>
                    <td class="px-4 py-3 text-sm">
                      <div class="font-medium text-ink-900">{{ r.apellidos_pcte }} {{ r.nombres_pcte }}</div>
                      <div class="text-xs text-ink-500">{{ r.documento_pcte }}</div>
                    </td>
                    <td class="px-4 py-3 text-sm text-ink-700 truncate max-w-[200px]" :title="r.diagnostico">{{ r.diagnostico }}</td>
                    <td class="px-4 py-3 text-sm text-ink-700 truncate max-w-[150px]" :title="r.prestador_destino">{{ r.prestador_destino || '—' }}</td>
                    <td class="px-4 py-3">
                      <span :class="estadoBadge(r.estado)" class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium">
                        {{ r.estado }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-if="preview.length > 15" class="px-4 py-3 bg-ink-50 border-t border-ink-200 text-center text-xs text-ink-500">
                Mostrando los primeros 15 de {{ preview.length }} registros. La exportación incluirá todos.
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
  import { ref, reactive, computed, onMounted } from 'vue'
  import api from '../../services/api'
  import DashboardLayout from '../../layouts/DashboardLayout.vue'
  import { useAuthStore } from '../../stores/auth'
  import {
    EyeIcon, DocumentTextIcon, TableCellsIcon, DocumentChartBarIcon,
    UserIcon, FunnelIcon, MagnifyingGlassIcon, ArrowPathIcon
  } from '@heroicons/vue/24/outline'

  const authStore = useAuthStore()
  const preview = ref([])
  const usuarios = ref([])
  const previewing = ref(false)
  const exportingPdf = ref(false)
  const exportingExcel = ref(false)

  // El backend ya fuerza el filtro, pero el frontend usa esto para mostrar/ocultar el dropdown
  const esAdmin = computed(() => ['superadmin', 'admin'].includes(authStore.user?.rol))

  const filters = reactive({
    fecha_desde: '',
    fecha_hasta: '',
    estado: '',
    mes: '',
    anio: '',
    creador_por: '',
    limit: 500,
  })

  const aniosDisponibles = computed(() => {
    const c = new Date().getFullYear()
    return [c, c - 1, c - 2, c - 3]
  })

  const buildParams = () => {
    const p = {}
    if (filters.fecha_desde) p.fecha_desde = filters.fecha_desde
    if (filters.fecha_hasta) p.fecha_hasta = filters.fecha_hasta
    if (filters.estado) p.estado = filters.estado
    if (filters.mes) p.mes = filters.mes
    if (filters.anio) p.anio = filters.anio
    // Solo enviamos creador_por si es admin, aunque el backend lo forzará de todos modos por seguridad
    if (esAdmin.value && filters.creador_por) p.creador_por = filters.creador_por
    p.limit = filters.limit
    return p
  }

  const applyFilters = () => { if (preview.value.length > 0) previewReport() }

  const resetFilters = () => {
    Object.assign(filters, { fecha_desde: '', fecha_hasta: '', estado: '', mes: '', anio: '', creador_por: '', limit: 500 })
    preview.value = []
  }

  const previewReport = async () => {
    previewing.value = true
    try {
      const { data } = await api.get('/reportes/data', { params: buildParams() })
      preview.value = data.data.data
    } catch (e) {
      alert(e.response?.data?.message || 'Error al generar vista previa')
    } finally {
      previewing.value = false
    }
  }

  const downloadFile = async (endpoint, filename, stateRef) => {
    stateRef.value = true
    try {
      const params = buildParams()
      const response = await api.get(endpoint, { params, responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (e) {
      alert('Error al exportar. Es posible que no tengas permisos o no haya datos.')
      console.error(e)
    } finally {
      stateRef.value = false
    }
  }

  const exportPdf = () => downloadFile('/reportes/pdf', `reporte_gestiones_${Date.now()}.pdf`, exportingPdf)
  const exportExcel = () => downloadFile('/reportes/excel', `reporte_gestiones_${Date.now()}.xlsx`, exportingExcel)

  const countByEstado = (estado) => preview.value.filter(r => r.estado === estado).length

  const estadoBadge = (estado) => ({
    'PENDIENTE': 'bg-amber-50 text-amber-700 border border-amber-200',
    'EN_TRAMITE': 'bg-blue-50 text-blue-700 border border-blue-200',
    'APROBADO': 'bg-brand-50 text-brand-700 border border-brand-200',
    'RECHAZADO': 'bg-red-50 text-red-700 border border-red-200',
    'ANULADO': 'bg-ink-100 text-ink-600 border border-ink-200',
  }[estado] || 'bg-ink-100 text-ink-600')

  const loadUsuarios = async () => {
    if (!esAdmin.value) return
    try {
      const { data } = await api.get('/reportes/usuarios', { metadata: { silent: true } })
      usuarios.value = data.data
    } catch (e) { console.error(e) }
  }

  onMounted(loadUsuarios)
</script>

