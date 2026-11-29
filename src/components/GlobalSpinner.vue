<!-- beremiac_front/src/components/GlobalSpinner.vue -->
<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition ease-out duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition ease-in duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="visible"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-ink-900/30 backdrop-blur-sm"
      >
        <div class="bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center gap-4">
          <div class="relative w-16 h-16">
            <div class="absolute inset-0 rounded-full border-4 border-ink-100"></div>
            <div class="absolute inset-0 rounded-full border-4 border-brand-600 border-t-transparent animate-spin"></div>
          </div>
          <p class="text-sm font-medium text-ink-700">{{ message }}</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
    import { computed } from 'vue'
    import { useSpinnerStore } from '../stores/spinner'

    const spinnerStore = useSpinnerStore()
    const visible = computed(() => spinnerStore.count > 0)
    const message = computed(() => spinnerStore.message)
</script>

