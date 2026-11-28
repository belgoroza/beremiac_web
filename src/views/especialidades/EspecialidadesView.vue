<!-- beremiac_front/src/views/especialidades/EspecialidadesView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-ink-900">Especialidades</h1>
          <p class="text-sm text-ink-500 mt-1">Catálogo de especialidades del hospital y de instituciones externas</p>
        </div>
        <button v-can="'especialidades.create'" @click="openCreate" class="btn-primary">
          <PlusIcon class="w-5 h-5" />
          Nueva especialidad
        </button>
      </div>

      <!-- Tabs + Filtros -->
      <div class="card">
        <div class="border-b border-ink-200 px-4">
          <nav class="flex gap-1 -mb-px">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              @click="activeTab = tab.value; loadEspecialidades()"
              :class="[
                'px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                activeTab === tab.value
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-ink-500 hover:text-ink-700 hover:border-ink-300'
              ]"
            >
              <component :is="tab.icon" class="w-4 h-4" />
              {{ tab.label }}
              <span :class="[
                'ml-1 px-2 py-0.5 rounded-full text-xs font-semibold',
                activeTab === tab.value ? 'bg-brand-100 text-brand-700' : 'bg-ink-100 text-ink-600'
              ]">
                {{ stats[tab.value] || 0 }}
              </span>
            </button>
          </nav>
        </div>

        <div class="p-4 flex flex-col sm:flex-row gap-3">
          <div class="flex-1 relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
            <input v-model="filters.search" @input="debouncedSearch" type="text" placeholder="Buscar especialidad..." class="input-field pl-10" />
          </div>
          <select v-model="filters.activo" @change="loadEspecialidades" class="input-field sm:w-40">
            <option value="">Todos</option>
            <option :value="1">Activas</option>
            <option :value="0">Inactivas</option>
          </select>
        </div>
      </div>

      <!-- Tabla -->
      <div class="card overflow-hidden">
        <div v-if="loading" class="p-12 text-center">
          <ArrowPathIcon class="w-8 h-8 mx-auto animate-spin text-brand-600 mb-2" />
          <p class="text-ink-500">Cargando especialidades...</p>
        </div>

        <div v-else-if="especialidades.length === 0" class="p-12 text-center">
          <BeakerIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
          <p class="text-ink-500">
            No hay especialidades {{ activeTab === 'propia' ? 'propias' : 'externas' }} registradas
          </p>
          <p class="text-xs text-ink-400 mt-1">
            {{ activeTab === 'propia' ? 'Las del hospital' : 'De instituciones de mayor complejidad' }}
          </p>
        </div>

        <table v-else class="min-w-full divide-y divide-ink-200">
          <thead class="bg-ink-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Especialidad</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Tipo</th>
              <th class="px-6 py-3 text-center text-xs font-semibold text-ink-600 uppercase">Gestiones</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Estado</th>
              <th class="px-6 py-3 text-right text-xs font-semibold text-ink-600 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100 bg-white">
            <tr v-for="e in especialidades" :key="e.id" class="hover:bg-ink-50 transition">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div :class="[
                    'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                    e.tipo === 'propia' ? 'bg-brand-100' : 'bg-ink-100'
                  ]">
                    <BeakerIcon :class="['w-5 h-5', e.tipo === 'propia' ? 'text-brand-700' : 'text-ink-600']" />
                  </div>
                  <div>
                    <div class="text-sm font-medium text-ink-900">{{ e.nombre }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span v-if="e.tipo === 'propia'" class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-medium">
                  <HeartIcon class="w-3 h-3" /> Propia
                </span>
                <span v-else class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-ink-100 text-ink-700 text-xs font-medium">
                  <GlobeAltIcon class="w-3 h-3" /> Externa
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center text-sm text-ink-700">
                {{ e.total_gestiones }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span v-if="e.activo" class="text-xs font-medium text-brand-600">● Activa</span>
                <span v-else class="text-xs font-medium text-ink-400">● Inactiva</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <div class="flex justify-end gap-1">
                  <button v-can="'especialidades.update'" @click="openEdit(e)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-600" title="Editar">
                    <PencilSquareIcon class="w-4 h-4" />
                  </button>
                  <button v-can="'especialidades.delete'" @click="confirmDelete(e)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-red-600" title="Eliminar">
                    <TrashIcon class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <EspecialidadFormModal :show="showForm" :especialidad="editingEspecialidad" :default-tipo="activeTab" @close="showForm = false" @saved="onSaved" />
    <ConfirmDialog :show="showConfirm" title="Eliminar especialidad" :message="`¿Eliminar '${deletingEspecialidad?.nombre}'?`" confirm-text="Eliminar" @confirm="deleteEspecialidad" @cancel="showConfirm = false" />
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../../services/api'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import EspecialidadFormModal from '../../components/EspecialidadFormModal.vue'
import ConfirmDialog from '../../components/ConfirmDialog.vue'
import {
  PlusIcon, MagnifyingGlassIcon, PencilSquareIcon, TrashIcon, BeakerIcon,
  HeartIcon, GlobeAltIcon, ArrowPathIcon
} from '@heroicons/vue/24/outline'

const tabs = [
  { value: 'propia', label: 'Propias', icon: HeartIcon },
  { value: 'externa', label: 'Externas', icon: GlobeAltIcon },
]

const especialidades = ref([])
const stats = ref({ propia: 0, externa: 0 })
const loading = ref(true)
const showForm = ref(false)
const showConfirm = ref(false)
const editingEspecialidad = ref(null)
const deletingEspecialidad = ref(null)
const activeTab = ref('propia')
const filters = reactive({ search: '', activo: '' })

let searchTimeout
const debouncedSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(loadEspecialidades, 400)
}

const loadEspecialidades = async () => {
  loading.value = true
  try {
    const params = { tipo: activeTab.value, ...filters }
    Object.keys(params).forEach(k => params[k] === '' && delete params[k])
    const { data } = await api.get('/especialidades', { params })
    especialidades.value = data.data.data
  } catch (e) { console.error(e) }
  finally { loading.value = false }
}

const loadStats = async () => {
  try {
    const { data } = await api.get('/especialidades/stats')
    stats.value = data.data
  } catch (e) { console.error(e) }
}

const openCreate = () => { editingEspecialidad.value = null; showForm.value = true }
const openEdit = (e) => { editingEspecialidad.value = e; showForm.value = true }
const confirmDelete = (e) => { deletingEspecialidad.value = e; showConfirm.value = true }

const deleteEspecialidad = async () => {
  try {
    await api.delete(`/especialidades/${deletingEspecialidad.value.id}`)
    showConfirm.value = false
    onSaved()
  } catch (e) { alert(e.response?.data?.message || 'Error al eliminar') }
}

const onSaved = () => { loadEspecialidades(); loadStats() }

onMounted(() => { loadEspecialidades(); loadStats() })
</script>
