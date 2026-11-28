<!-- beremiac_front/src/views/prestadores/PrestadoresView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-ink-900">Prestadores</h1>
          <p class="text-sm text-ink-500 mt-1">Instituciones de salud (propias y externas)</p>
        </div>
        <button v-can="'prestadores.create'" @click="openCreate" class="btn-primary">
          <PlusIcon class="w-5 h-5" />
          Nuevo prestador
        </button>
      </div>

      <div class="card p-4 flex flex-col sm:flex-row gap-3">
        <div class="flex-1 relative">
          <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
          <input v-model="filters.search" @input="debouncedSearch" type="text" placeholder="Buscar por nombre o RUC..." class="input-field pl-10" />
        </div>
        <select v-model="filters.zona" @change="loadPrestadores" class="input-field sm:w-40">
          <option value="">Todas las zonas</option>
          <option v-for="z in zonas" :key="z" :value="z">{{ z }}</option>
        </select>
        <select v-model="filters.es_propio" @change="loadPrestadores" class="input-field sm:w-44">
          <option value="">Todos los tipos</option>
          <option :value="1">Propios</option>
          <option :value="0">Externos</option>
        </select>
        <select v-model="filters.activo" @change="loadPrestadores" class="input-field sm:w-40">
          <option value="">Todos</option>
          <option :value="1">Activos</option>
          <option :value="0">Inactivos</option>
        </select>
      </div>

      <div class="card overflow-hidden">
        <div v-if="loading" class="p-12 text-center">
          <ArrowPathIcon class="w-8 h-8 mx-auto animate-spin text-brand-600 mb-2" />
          <p class="text-ink-500">Cargando prestadores...</p>
        </div>

        <div v-else-if="prestadores.length === 0" class="p-12 text-center">
          <BuildingOfficeIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
          <p class="text-ink-500">No hay prestadores registrados</p>
        </div>

        <table v-else class="min-w-full divide-y divide-ink-200">
          <thead class="bg-ink-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Prestador</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Ubicación</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Complejidad</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Tipo</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Estado</th>
              <th class="px-6 py-3 text-right text-xs font-semibold text-ink-600 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100 bg-white">
            <tr v-for="p in prestadores" :key="p.id" class="hover:bg-ink-50 transition">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center shrink-0">
                    <BuildingOfficeIcon class="w-5 h-5 text-brand-700" />
                  </div>
                  <div class="min-w-0">
                    <div class="text-sm font-medium text-ink-900 truncate">{{ p.nombre }}</div>
                    <div class="text-xs text-ink-500 font-mono">RUC: {{ p.ruc }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-ink-900">{{ p.zona || '—' }}</div>
                <div class="text-xs text-ink-500">{{ p.provincia || '—' }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-ink-700">
                {{ p.nivel_complejidad || '—' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span v-if="p.es_propio" class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-medium">
                  <HeartIcon class="w-3 h-3" /> Propio
                </span>
                <span v-else class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-ink-100 text-ink-700 text-xs font-medium">
                  Externo
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span v-if="p.activo" class="text-xs font-medium text-brand-600">● Activo</span>
                <span v-else class="text-xs font-medium text-ink-400">● Inactivo</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <div class="flex justify-end gap-1">
                  <button v-can="'prestadores.update'" @click="openEdit(p)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-600" title="Editar">
                    <PencilSquareIcon class="w-4 h-4" />
                  </button>
                  <button v-can="'prestadores.delete'" @click="confirmDelete(p)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-red-600" title="Eliminar">
                    <TrashIcon class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="!loading && prestadores.length > 0" class="px-6 py-4 border-t border-ink-200 flex items-center justify-between">
          <p class="text-sm text-ink-500">Mostrando {{ prestadores.length }} de {{ pagination.total }} prestadores</p>
          <div class="flex gap-2">
            <button :disabled="pagination.page <= 1" @click="changePage(pagination.page - 1)" class="px-3 py-1 text-sm rounded-md border border-ink-200 hover:bg-ink-50 disabled:opacity-40">Anterior</button>
            <button :disabled="pagination.page >= pagination.totalPages" @click="changePage(pagination.page + 1)" class="px-3 py-1 text-sm rounded-md border border-ink-200 hover:bg-ink-50 disabled:opacity-40">Siguiente</button>
          </div>
        </div>
      </div>
    </div>

    <PrestadorFormModal :show="showForm" :prestador="editingPrestador" @close="showForm = false" @saved="loadPrestadores" />
    <ConfirmDialog :show="showConfirm" title="Eliminar prestador" :message="`¿Eliminar a '${deletingPrestador?.nombre}'?`" confirm-text="Eliminar" @confirm="deletePrestador" @cancel="showConfirm = false" />
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../../services/api'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import PrestadorFormModal from '../../components/PrestadorFormModal.vue'
import ConfirmDialog from '../../components/ConfirmDialog.vue'
import { PlusIcon, MagnifyingGlassIcon, PencilSquareIcon, TrashIcon, BuildingOfficeIcon, HeartIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'

const prestadores = ref([])
const zonas = ref([])
const loading = ref(true)
const showForm = ref(false)
const showConfirm = ref(false)
const editingPrestador = ref(null)
const deletingPrestador = ref(null)
const filters = reactive({ search: '', zona: '', es_propio: '', activo: '' })
const pagination = reactive({ page: 1, perPage: 15, total: 0, totalPages: 1 })

let searchTimeout
const debouncedSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => { pagination.page = 1; loadPrestadores() }, 400)
}

const loadPrestadores = async () => {
  loading.value = true
  try {
    const params = { page: pagination.page, per_page: pagination.perPage, ...filters }
    Object.keys(params).forEach(k => params[k] === '' && delete params[k])
    const { data } = await api.get('/prestadores', { params })
    prestadores.value = data.data.data
    Object.assign(pagination, { total: data.data.total, totalPages: data.data.totalPages, page: data.data.page })
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadZonas = async () => {
  try {
    const { data } = await api.get('/prestadores/zonas')
    zonas.value = data.data
  } catch (e) { console.error(e) }
}

const changePage = (p) => { pagination.page = p; loadPrestadores() }
const openCreate = () => { editingPrestador.value = null; showForm.value = true }
const openEdit = (p) => { editingPrestador.value = p; showForm.value = true }
const confirmDelete = (p) => { deletingPrestador.value = p; showConfirm.value = true }

const deletePrestador = async () => {
  try {
    await api.delete(`/prestadores/${deletingPrestador.value.id}`)
    showConfirm.value = false
    loadPrestadores()
  } catch (e) { alert(e.response?.data?.message || 'Error al eliminar') }
}

onMounted(() => { loadPrestadores(); loadZonas() })
</script>
