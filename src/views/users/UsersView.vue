<!-- beremiac_front/src/views/users/UsersView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-ink-900">Usuarios</h1>
          <p class="text-sm text-ink-500 mt-1">Gestiona los usuarios del sistema</p>
        </div>
        <button v-can="'users.create'" @click="openCreate" class="btn-primary">
          <PlusIcon class="w-5 h-5" />
          Nuevo usuario
        </button>
      </div>

      <!-- Filtros -->
      <div class="card p-4 flex flex-col sm:flex-row gap-3">
        <div class="flex-1 relative">
          <MagnifyingGlassIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
          <input v-model="filters.search" @input="debouncedSearch" type="text" placeholder="Buscar por nombre o email..." class="input-field pl-10" />
        </div>
        <select v-model="filters.rol_id" @change="loadUsers" class="input-field sm:w-48">
          <option value="">Todos los roles</option>
          <option v-for="rol in roles" :key="rol.id" :value="rol.id">{{ rol.nombre }}</option>
        </select>
        <select v-model="filters.activo" @change="loadUsers" class="input-field sm:w-40">
          <option value="">Todos</option>
          <option :value="1">Activos</option>
          <option :value="0">Inactivos</option>
        </select>
      </div>

      <!-- Tabla -->
      <div class="card overflow-hidden">
        <div v-if="loading" class="p-12 text-center text-ink-500">
          <ArrowPathIcon class="w-8 h-8 mx-auto animate-spin text-brand-600 mb-2" />
          Cargando usuarios...
        </div>

        <div v-else-if="users.length === 0" class="p-12 text-center">
          <UsersIcon class="w-12 h-12 mx-auto text-ink-300 mb-3" />
          <p class="text-ink-500">No se encontraron usuarios</p>
        </div>

        <table v-else class="min-w-full divide-y divide-ink-200">
          <thead class="bg-ink-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Usuario</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Rol</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Estado</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase tracking-wider">Último login</th>
              <th class="px-6 py-3 text-right text-xs font-semibold text-ink-600 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100 bg-white">
            <tr v-for="user in users" :key="user.id" class="hover:bg-ink-50 transition">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center">
                    <span class="text-sm font-semibold text-brand-700">{{ initials(user.nombre) }}</span>
                  </div>
                  <div>
                    <div class="text-sm font-medium text-ink-900">{{ user.nombre }}</div>
                    <div class="text-xs text-ink-500">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-medium capitalize">
                  {{ user.rol }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span v-if="user.bloqueado" class="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                  <LockClosedIcon class="w-4 h-4" /> Bloqueado
                </span>
                <span v-else-if="user.activo" class="inline-flex items-center gap-1 text-xs font-medium text-brand-600">
                  <CheckCircleIcon class="w-4 h-4" /> Activo
                </span>
                <span v-else class="inline-flex items-center gap-1 text-xs font-medium text-ink-400">
                  <XCircleIcon class="w-4 h-4" /> Inactivo
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-ink-500">
                {{ user.ultimo_login_at ? formatDate(user.ultimo_login_at) : 'Nunca' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm">
                <div class="flex justify-end gap-1">
                  <button v-if="user.bloqueado" v-can="'users.unlock'" @click="handleUnlock(user)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-600" title="Desbloquear">
                    <LockOpenIcon class="w-4 h-4" />
                  </button>
                  <button v-can="'users.update'" @click="openEdit(user)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-600" title="Editar">
                    <PencilSquareIcon class="w-4 h-4" />
                  </button>
                  <button v-can="'users.delete'" @click="confirmDelete(user)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-red-600" title="Eliminar">
                    <TrashIcon class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Paginación -->
        <div v-if="!loading && users.length > 0" class="px-6 py-4 border-t border-ink-200 flex items-center justify-between">
          <p class="text-sm text-ink-500">
            Mostrando {{ users.length }} de {{ pagination.total }} usuarios
          </p>
          <div class="flex gap-2">
            <button :disabled="pagination.page <= 1" @click="changePage(pagination.page - 1)" class="px-3 py-1 text-sm rounded-md border border-ink-200 hover:bg-ink-50 disabled:opacity-40">
              Anterior
            </button>
            <button :disabled="pagination.page >= pagination.totalPages" @click="changePage(pagination.page + 1)" class="px-3 py-1 text-sm rounded-md border border-ink-200 hover:bg-ink-50 disabled:opacity-40">
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modales -->
    <UserFormModal :show="showForm" :user="editingUser" :roles="roles" @close="showForm = false" @saved="loadUsers" />
    <ConfirmDialog :show="showConfirm" title="Eliminar usuario" :message="`¿Estás seguro de eliminar a ${deletingUser?.nombre}? Esta acción no se puede deshacer.`" confirm-text="Eliminar" @confirm="deleteUser" @cancel="showConfirm = false" />
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../../services/api'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import UserFormModal from '../../components/UserFormModal.vue'
import ConfirmDialog from '../../components/ConfirmDialog.vue'
import {
  PlusIcon, MagnifyingGlassIcon, PencilSquareIcon, TrashIcon,
  LockClosedIcon, LockOpenIcon, CheckCircleIcon, XCircleIcon,
  UsersIcon, ArrowPathIcon
} from '@heroicons/vue/24/outline'

const users = ref([])
const roles = ref([])
const loading = ref(true)
const showForm = ref(false)
const showConfirm = ref(false)
const editingUser = ref(null)
const deletingUser = ref(null)

const filters = reactive({ search: '', rol_id: '', activo: '' })
const pagination = reactive({ page: 1, perPage: 15, total: 0, totalPages: 1 })

let searchTimeout
const debouncedSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => { pagination.page = 1; loadUsers() }, 400)
}

const loadUsers = async () => {
  loading.value = true
  try {
    const params = { page: pagination.page, per_page: pagination.perPage, ...filters }
    Object.keys(params).forEach(k => params[k] === '' && delete params[k])
    const { data } = await api.get('/users', { params })
    users.value = data.data.data
    Object.assign(pagination, {
      total: data.data.total,
      totalPages: data.data.totalPages,
      page: data.data.page
    })
  } catch (e) {
    console.error('Error cargando usuarios', e)
  } finally {
    loading.value = false
  }
}

const loadRoles = async () => {
  try {
    // Endpoint de roles (lo crearemos después). Por ahora estático:
    roles.value = [
      { id: 1, nombre: 'superadmin' },
      { id: 2, nombre: 'admin' },
    ]
  } catch (e) {
    console.error(e)
  }
}

const changePage = (p) => { pagination.page = p; loadUsers() }
const openCreate = () => { editingUser.value = null; showForm.value = true }
const openEdit = (u) => { editingUser.value = u; showForm.value = true }
const confirmDelete = (u) => { deletingUser.value = u; showConfirm.value = true }

const deleteUser = async () => {
  try {
    await api.delete(`/users/${deletingUser.value.id}`)
    showConfirm.value = false
    loadUsers()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al eliminar')
  }
}

const handleUnlock = async (u) => {
  try {
    await api.post(`/users/${u.id}/unlock`)
    loadUsers()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al desbloquear')
  }
}

const initials = (name) => name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
const formatDate = (d) => new Date(d).toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' })

onMounted(() => { loadUsers(); loadRoles() })
</script>

