<!-- beremiac_front/src/views/gestion/ReportesView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold text-ink-900">Reportes</h1>
        <p class="text-sm text-ink-500 mt-1">Genera reportes de gestiones en PDF y Excel</p>
      </div>

      <!-- Banner de scope -->
      <div v-if="scope === 'own'" class="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3">
        <InformationCircleIcon class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p class="text-sm font-medium text-amber-800">Vista limitada a tu producción</p>
          <p class="text-xs text-amber-700 mt-1">Tu rol no es administrativo, solo puedes ver y exportar tus propios registros.</p>
        </div>
      </div>

      <!-- Filtros -->
      <div class="card p-6 space-y-4">
        <h3 class="text-sm font-semibold text-ink-900">Filtros del reporte</h3>

        <!-- Filtro por usuario (solo admin/superadmin) -->
        <div v-if="puedeFiltrarUsuarios">
          <label class="block text-sm font-medium text-ink-700 mb-1">Usuario creador</label>
          <div class="relative">
            <UserIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400 pointer-events-none z-10" />
            <select
              v-model="filters.creador_por"
              @change="applyFilters"
              class="input-field pl-10"
            >
              <option value="">Todos los usuarios</option>
              <option v-for="u in usuarios" :key="u" :value="u">{{ u }}</option>
            </select>
          </div>
          <p class="text-xs text-ink-500 mt-1">Filtra las gestiones creadas por un usuario específico</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-1">Fecha desde</label>
            <input v-model="filters.fecha_desde" type="date" class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-1">Fecha hasta</label>
            <input v-model="filters.fecha_hasta" type="date" class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-1">Estado</label>
            <select v-model="filters.estado" class="input-field">
              <option value="">Todos los estados</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_TRAMITE">En trámite</option>
              <option value="APROBADO">Aprobado</option>
              <option value="RECHAZADO">Rechazado</option>
              <option value="ANULADO">Anulado</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-1">Mes</label>
            <select v-model="filters.mes" class="input-field">
              <option value="">Todos los meses</option>
              <option v-for="(m, idx) in meses" :key="m" :value="String(idx+1).padStart(2,'0')">{{ m }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-1">Año</label>
            <select v-model="filters.anio" class="input-field">
              <option value="">Todos los años</option>
              <option v-for="a in aniosDisponibles" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-ink-700 mb-1">Límite de registros</label>
            <select v-model.number="filters.limit" class="input-field">
              <option :value="100">100 registros</option>
              <option :value="500">500 registros</option>
              <option :value="1000">1.000 registros</option>
              <option :value="5000">5.000 registros</option>
              <option :value="20000">Todos (puede tardar)</option>
            </select>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-ink-200">
          <button @click="resetFilters" class="px-4 py-2 text-sm font-medium text-ink-600 hover:bg-ink-100 rounded-lg">
            Limpiar filtros
          </button>
          <button @click="previewReport" :disabled="previewing" class="px-4 py-2 text-sm font-medium text-ink-700 border border-ink-200 rounded-lg hover:bg-ink-50 flex items-center gap-2">
            <EyeIcon class="w-4 h-4" />
            {{ previewing ? 'Cargando...' : 'Vista previa' }}
          </button>
        </div>
      </div>

      <!-- KPIs del reporte -->
      <div v-if="preview.length > 0" class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div class="card p-4">
          <span class="text-xs font-medium text-ink-500 uppercase">Total registros</span>
          <p class="text-2xl font-bold text-ink-900 mt-1">{{ preview.length }}</p>
        </div>
        <div class="card p-4">
          <span class="text-xs font-medium text-ink-500 uppercase">Aprobadas</span>
          <p class="text-2xl font-bold text-brand-700 mt-1">{{ countByEstado('APROBADO') }}</p>
        </div>
        <div class="card p-4">
          <span class="text-xs font-medium text-ink-500 uppercase">Pendientes</span>
          <p class="text-2xl font-bold text-amber-700 mt-1">{{ countByEstado('PENDIENTE') }}</p>
        </div>
        <div class="card p-4">
          <span class="text-xs font-medium text-ink-500 uppercase">Rechazadas</span>
          <p class="text-2xl font-bold text-red-700 mt-1">{{ countByEstado('RECHAZADO') }}</p>
        </div>
      </div>

      <!-- Vista previa -->
      <div v-if="preview.length > 0" class="card overflow-hidden">
        <div class="px-6 py-4 border-b border-ink-200 flex items-center justify-between">
          <h3 class="text-sm font-semibold text-ink-900">Vista previa (primeros 10)</h3>
          <div class="flex gap-2">
            <button v-can="'reports.export_pdf'" @click="exportPdf" :disabled="exportingPdf" class="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2 disabled:opacity-60">
              <DocumentTextIcon class="w-4 h-4" />
              {{ exportingPdf ? 'Generando...' : 'Exportar PDF' }}
            </button>
            <button v-can="'reports.export_excel'" @click="exportExcel" :disabled="exportingExcel" class="px-4 py-2 text-sm font-medium bg-brand-600 text-white rounded-lg hover:bg-brand-700 flex items-center gap-2 disabled:opacity-60">
              <TableCellsIcon class="w-4 h-4" />
              {{ exportingExcel ? 'Generando...' : 'Exportar Excel' }}
            </button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-ink-200">
            <thead class="bg-ink-50">
              <tr>
                <th class="px-3 py-2 text-left text-xs font-semibold text-ink-600">ID</th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-ink-600">Fecha</th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-ink-600">Paciente</th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-ink-600">Diagnóstico</th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-ink-600">Destino</th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-ink-600">Estado</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-ink-100 bg-white">
              <tr v-for="r in preview.slice(0, 10)" :key="r.id">
                <td class="px-3 py-2 text-sm font-mono">#{{ r.id }}</td>
                <td class="px-3 py-2 text-sm">{{ r.fecha_solicitud }}</td>
                <td class="px-3 py-2 text-sm">
                  <div class="font-medium text-ink-900">{{ r.apellidos_pcte }} {{ r.nombres_pcte }}</div>
                  <div class="text-xs text-ink-500">{{ r.documento_pcte }} · {{ r.edad1_pcte }} {{ r.edad2_pcte }}</div>
                </td>
                <td class="px-3 py-2 text-sm truncate max-w-xs">{{ r.diagnostico }}</td>
                <td class="px-3 py-2 text-sm truncate max-w-xs">{{ r.prestador_destino || '—' }}</td>
                <td class="px-3 py-2 text-sm">{{ r.estado }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-else class="card p-12 text-center">
        <DocumentChartBarIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
        <p class="text-ink-500">Configura los filtros y haz click en "Vista previa"</p>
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
    InformationCircleIcon, UserIcon,
  } from '@heroicons/vue/24/outline'

  const authStore = useAuthStore()

  const preview = ref([])
  const usuarios = ref([])
  const scope = ref('all')
  const previewing = ref(false)
  const exportingPdf = ref(false)
  const exportingExcel = ref(false)

  const puedeFiltrarUsuarios = computed(() => ['superadmin', 'admin'].includes(authStore.user?.rol))

  const filters = reactive({
    fecha_desde: '',
    fecha_hasta: '',
    estado: '',
    mes: '',
    anio: '',
    creador_por: '',
    limit: 500,
  })

  const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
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
    if (filters.creador_por) p.creador_por = filters.creador_por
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
      scope.value = data.data.scope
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
      alert('Error al exportar. Revisa la consola para más detalles.')
      console.error(e)
    } finally {
      stateRef.value = false
    }
  }

  const exportPdf = () => downloadFile('/reportes/pdf', `reporte_${Date.now()}.pdf`, exportingPdf)
  const exportExcel = () => downloadFile('/reportes/excel', `reporte_${Date.now()}.xlsx`, exportingExcel)

  const countByEstado = (estado) => preview.value.filter(r => r.estado === estado).length

  const loadUsuarios = async () => {
    if (!puedeFiltrarUsuarios.value) return
    try {
      const { data } = await api.get('/reportes/usuarios', { metadata: { silent: true } })
      usuarios.value = data.data
    } catch (e) { console.error(e) }
  }

  onMounted(loadUsuarios)
</script>

