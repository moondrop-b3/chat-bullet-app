<script setup lang="ts">
import { ref, onMounted } from "vue";
import type { DisplayInfo, DisplayBounds } from "@renderer/types";
import BaseButton from "./BaseButton.vue";

const displays = ref<DisplayInfo[]>([]);
const selectedDisplayId = ref<number | null>(null);
const overlayBounds = ref<DisplayBounds | null>(null);
const isEditMode = ref(false);
const isOverlayVisible = ref(true);

onMounted(async () => {
  displays.value = await window.api.getDisplays();
  if (displays.value.length > 0) {
    selectedDisplayId.value = displays.value[0].id;
  }
  overlayBounds.value = await window.api.getOverlayBounds();
  window.api.onOverlayEditMode(async (enabled) => {
    isEditMode.value = enabled;
    if (!enabled) {
      overlayBounds.value = await window.api.getOverlayBounds();
    }
  });
});

async function applyDisplay(): Promise<void> {
  if (selectedDisplayId.value === null) {
    return;
  }
  await window.api.setDisplay(selectedDisplayId.value);
  overlayBounds.value = await window.api.getOverlayBounds();
}

async function applyBounds(): Promise<void> {
  if (!overlayBounds.value) {
    return;
  }
  await window.api.setOverlayBounds(overlayBounds.value);
}

async function resetBounds(): Promise<void> {
  await window.api.resetOverlayBounds();
  overlayBounds.value = await window.api.getOverlayBounds();
}

async function toggleVisible(): Promise<void> {
  isOverlayVisible.value = await window.api.toggleOverlayVisible();
  if (isOverlayVisible.value) {
    isEditMode.value = false;
  }
}

async function toggleEditMode(): Promise<void> {
  isEditMode.value = await window.api.toggleEditMode();
  if (!isEditMode.value) {
    overlayBounds.value = await window.api.getOverlayBounds();
  }
}
</script>

<template>
  <section class="space-y-3">
    <h2 class="text-base font-semibold text-cb-admin-text">オーバーレイ設定</h2>

    <div v-if="displays.length > 1" class="flex items-center gap-2">
      <span class="text-xs text-cb-admin-text-muted shrink-0">モニター</span>
      <select
        v-model="selectedDisplayId"
        class="border border-cb-admin-border rounded px-2 py-1 text-xs text-cb-admin-text bg-white"
      >
        <option v-for="display in displays" :key="display.id" :value="display.id">
          {{ display.label }} ({{ display.bounds.width }}×{{ display.bounds.height }})
        </option>
      </select>
      <BaseButton variant="tonal" color="primary" size="xs" class="shrink-0" @click="applyDisplay">
        適用
      </BaseButton>
    </div>

    <div v-if="overlayBounds" class="flex items-center gap-3 flex-wrap">
      <label class="flex items-center gap-1">
        <span class="text-xs text-cb-admin-text-muted">X</span>
        <input
          v-model.number="overlayBounds.x"
          type="number"
          class="border border-cb-admin-border rounded px-1.5 py-1 text-xs w-16 bg-white text-cb-admin-text"
        />
      </label>
      <label class="flex items-center gap-1">
        <span class="text-xs text-cb-admin-text-muted">Y</span>
        <input
          v-model.number="overlayBounds.y"
          type="number"
          class="border border-cb-admin-border rounded px-1.5 py-1 text-xs w-16 bg-white text-cb-admin-text"
        />
      </label>
      <label class="flex items-center gap-1">
        <span class="text-xs text-cb-admin-text-muted">幅</span>
        <input
          v-model.number="overlayBounds.width"
          type="number"
          min="100"
          class="border border-cb-admin-border rounded px-1.5 py-1 text-xs w-16 bg-white text-cb-admin-text"
        />
      </label>
      <label class="flex items-center gap-1">
        <span class="text-xs text-cb-admin-text-muted">高さ</span>
        <input
          v-model.number="overlayBounds.height"
          type="number"
          min="100"
          class="border border-cb-admin-border rounded px-1.5 py-1 text-xs w-16 bg-white text-cb-admin-text"
        />
      </label>
    </div>

    <div v-if="overlayBounds" class="flex gap-2 flex-wrap">
      <button
        class="px-3 py-1.5 rounded font-medium text-sm border"
        :class="
          isOverlayVisible
            ? 'bg-white text-cb-admin-text border-cb-admin-border'
            : 'bg-cb-admin-text text-white border-cb-admin-text'
        "
        @click="toggleVisible"
      >
        {{ isOverlayVisible ? "オーバーレイ非表示" : "オーバーレイ表示" }}
      </button>
      <button
        class="px-3 py-1.5 rounded font-medium text-sm border"
        :class="
          isEditMode
            ? 'bg-cb-admin-danger-bg text-cb-admin-danger border-cb-admin-danger animate-pulse'
            : 'bg-white text-cb-admin-text border-cb-admin-border'
        "
        @click="toggleEditMode"
      >
        {{ isEditMode ? "編集終了" : "画面上で編集" }}
      </button>
      <BaseButton variant="tonal" color="primary" @click="applyBounds">適用</BaseButton>
      <BaseButton variant="tonal" color="secondary" @click="resetBounds">リセット</BaseButton>
    </div>
  </section>
</template>
