<!-- beremiac_front/src/views/roles/RolesView.vue -->
<template>
  <DashboardLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-ink-900">Roles y Permisos</h1>
          <p class="text-sm text-ink-500 mt-1">Gestiona los roles del sistema y sus permisos granulares</p>
        </div>
        <button v-can="'roles.create'" @click="openCreate" class="btn-primary">
          <PlusIcon class="w-5 h-5" />
          Nuevo rol
        </button>
      </div>

      <!-- Tabla -->
      <div class="card overflow-hidden">
        <div v-if="loading" class="p-12 text-center">
          <ArrowPathIcon class="w-8 h-8 mx-auto animate-spin text-brand-600 mb-2" />
          <p class="text-ink-500">Cargando roles...</p>
        </div>

        <table v-else class="min-w-full divide-y divide-ink-200">
          <thead class="bg-ink-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Rol</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-ink-600 uppercase">Tipo</th>
              <th class="px-6 py-3 text-center text-xs font-semibold text-ink-600 uppercase">Usuarios</th>
              <th class="px-6 py-3 text-center text-xs font-semibold text-ink-600 uppercase">Permisos</th>
              <th class="px-6 py-3 text-right text-xs font-semibold text-ink-600 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100 bg-white">
            <tr v-for="rol in roles" :key="rol.id" class="hover:bg-ink-50 transition">
              <td class="px-6 py-4">
                <div>
                  <div class="text-sm font-semibold text-ink-900 capitalize">{{ rol.nombre }}</div>
                  <div class="text-xs text-ink-500">{{ rol.descripcion || '—' }}</div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span v-if="rol.es_sistema" class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200">
                  <LockClosedIcon class="w-3 h-3" />
                  Sistema
                </span>
                <span v-else class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-brand-50 text-brand-700 text-xs font-medium border border-brand-200">
                  <SparklesIcon class="w-3 h-3" />
                  Custom
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <span class="inline-flex items-center gap-1 text-sm text-ink-700">
                  <UsersIcon class="w-4 h-4 text-ink-400" />
                  {{ rol.total_usuarios }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-center">
                <span class="inline-flex items-center gap-1 text-sm text-ink-700">
                  <KeyIcon class="w-4 h-4 text-ink-400" />
                  {{ rol.total_permisos }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <div class="flex justify-end gap-1">
                  <button v-can="'roles.assign_permissions'" @click="openPermissions(rol)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-600" title="Editar permisos">
                    <KeyIcon class="w-4 h-4" />
                  </button>
                  <button v-can="'roles.update'" @click="openEdit(rol)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-brand-600" title="Editar rol">
                    <PencilSquareIcon class="w-4 h-4" />
                  </button>
                  <button v-can="'roles.delete'" :disabled="rol.es_sistema" @click="confirmDelete(rol)" class="p-2 rounded-lg text-ink-400 hover:bg-ink-100 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed" title="Eliminar">
                    <TrashIcon class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modales -->
    <RoleFormModal :show="showForm" :role="editingRole" @close="showForm = false" @saved="loadRoles" />
    <PermissionsMatrix :show="showPerms" :role="permsRole" @close="showPerms = false" @saved="onPermsSaved" />
    <ConfirmDialog :show="showConfirm" title="Eliminar rol" :message="`¿Eliminar el rol '${deletingRole?.nombre}'? Los usuarios con este rol no podrán iniciar sesión.`" confirm-text="Eliminar" @confirm="deleteRole" @cancel="showConfirm = false" />
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../../services/api'
import DashboardLayout from '../../layouts/DashboardLayout.vue'
import RoleFormModal from '../../components/RoleFormModal.vue'
import PermissionsMatrix from '../../components/PermissionsMatrix.vue'
import ConfirmDialog from '../../components/ConfirmDialog.vue'
import { PlusIcon, PencilSquareIcon, TrashIcon, KeyIcon, UsersIcon, LockClosedIcon, SparklesIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'

const roles = ref([])
const loading = ref(true)
const showForm = ref(false)
const showPerms = ref(false)
const showConfirm = ref(false)
const editingRole = ref(null)
const permsRole = ref(null)
const deletingRole = ref(null)

const loadRoles = async () => {
  loading.value = true
  try {
    const { data } = await api.get('/roles')
    roles.value = data.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const openCreate = () => { editingRole.value = null; showForm.value = true }
const openEdit = (r) => { editingRole.value = r; showForm.value = true }
const openPermissions = (r) => { permsRole.value = r; showPerms.value = true }
const confirmDelete = (r) => { deletingRole.value = r; showConfirm.value = true }

const deleteRole = async () => {
  try {
    await api.delete(`/roles/${deletingRole.value.id}`)
    showConfirm.value = false
    loadRoles()
  } catch (e) {
    alert(e.response?.data?.message || 'Error al eliminar')
  }
}

const onPermsSaved = () => { showPerms.value = false; loadRoles() }

onMounted(loadRoles)
</script>
