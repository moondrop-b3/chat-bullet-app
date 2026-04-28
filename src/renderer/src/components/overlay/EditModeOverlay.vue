<script setup lang="ts">
defineEmits<{
  confirm: [];
  cancel: [];
}>();
</script>

<template>
  <div class="absolute inset-0 z-50 pointer-events-auto cb-edit-overlay box-border">
    <div
      class="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none"
    >
      <div class="cb-action-group cb-no-drag flex items-center gap-2 pointer-events-auto">
        <button
          class="text-white hover:text-white text-sm font-medium cursor-pointer transition-colors px-4 py-2 cb-cancel-btn rounded-md"
          @click="$emit('cancel')"
        >
          キャンセル
        </button>
        <button
          class="bg-cb-admin-danger hover:bg-cb-admin-danger-strong text-white rounded-md px-5 py-2 text-sm font-semibold cursor-pointer transition-colors"
          @click="$emit('confirm')"
        >
          確定
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cb-edit-overlay {
  border: 4px solid var(--color-admin-danger);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.5),
    inset 0 0 0 1px rgba(255, 255, 255, 0.5);
  background: rgba(0, 0, 0, 0.65);
  -webkit-app-region: drag;
}
.cb-action-group {
  background: rgba(0, 0, 0, 0.65);
  border-radius: 10px;
  padding: 6px 8px;
}
.cb-cancel-btn {
  background: rgb(60, 60, 60);
}
.cb-cancel-btn:hover {
  background: rgb(80, 80, 80);
}
.cb-no-drag {
  -webkit-app-region: no-drag;
}
</style>
