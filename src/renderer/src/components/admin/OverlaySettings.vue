<script setup lang="ts">
import { ref, onMounted } from "vue";
import type { DisplayInfo } from "@renderer/types";
import BaseButton from "./BaseButton.vue";

const displays = ref<DisplayInfo[]>([]);
const selectedDisplayId = ref<number | null>(null);
const isEditMode = ref(false);
const isOverlayVisible = ref(true);

onMounted(async () => {
  displays.value = await window.api.getDisplays();
  if (displays.value.length > 0) {
    selectedDisplayId.value = displays.value[0].id;
  }
  window.api.onOverlayEditMode((enabled) => {
    isEditMode.value = enabled;
  });
});

async function applyDisplay(): Promise<void> {
  if (selectedDisplayId.value === null) {
    return;
  }
  await window.api.setDisplay(selectedDisplayId.value);
}

async function resetBounds(): Promise<void> {
  await window.api.resetOverlayBounds();
}

async function toggleVisible(): Promise<void> {
  isOverlayVisible.value = await window.api.toggleOverlayVisible();
  if (isOverlayVisible.value) {
    isEditMode.value = false;
  }
}

async function toggleEditMode(): Promise<void> {
  isEditMode.value = await window.api.toggleEditMode();
}
</script>

<template>
  <section class="space-y-3 border-t border-cb-admin-border pt-5 text-sm text-cb-admin-text">
    <div v-if="displays.length > 1" class="flex items-center justify-between gap-3">
      <span class="shrink-0">モニター</span>
      <select
        v-model="selectedDisplayId"
        class="min-w-0 border border-cb-admin-border rounded px-2 py-1 text-xs text-cb-admin-text bg-cb-admin-surface-2"
        @change="applyDisplay"
      >
        <option v-for="display in displays" :key="display.id" :value="display.id">
          {{ display.label }} ({{ display.bounds.width }}×{{ display.bounds.height }})
        </option>
      </select>
    </div>

    <div class="flex items-center justify-between gap-3">
      <span>オーバーレイ</span>
      <BaseButton
        :variant="isOverlayVisible ? 'tonal' : 'outlined'"
        :color="isOverlayVisible ? 'primary' : 'secondary'"
        size="xs"
        @click="toggleVisible"
      >
        {{ isOverlayVisible ? "表示中" : "非表示" }}
      </BaseButton>
    </div>

    <div class="flex items-center justify-between gap-3">
      <span>表示範囲</span>
      <div class="flex gap-2">
        <BaseButton
          variant="outlined"
          :color="isEditMode ? 'danger' : 'secondary'"
          size="xs"
          @click="toggleEditMode"
        >
          {{ isEditMode ? "編集終了" : "画面上で編集" }}
        </BaseButton>
        <BaseButton variant="outlined" size="xs" @click="resetBounds">
          全画面に戻す
        </BaseButton>
      </div>
    </div>
  </section>
</template>
