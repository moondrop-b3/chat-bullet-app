<script setup lang="ts">
import type { AppConfig } from "@renderer/types";

const config = defineModel<AppConfig>({ required: true });

const emit = defineEmits<{
  change: [];
}>();
</script>

<template>
  <section>
    <div class="space-y-3">
      <label class="flex items-center gap-3">
        <span class="w-36 text-sm text-cb-admin-text">表示時間: {{ config.durationSec }}秒</span>
        <input
          v-model.number="config.durationSec"
          type="range"
          min="2"
          max="12"
          step="1"
          class="flex-1"
          @change="emit('change')"
        />
      </label>
      <label class="flex items-center gap-3">
        <span class="w-36 text-sm text-cb-admin-text">文字サイズ: {{ config.fontSize }}px</span>
        <input
          v-model.number="config.fontSize"
          type="range"
          min="24"
          max="96"
          class="flex-1"
          @change="emit('change')"
        />
      </label>
      <label class="flex items-center gap-3">
        <input
          v-model="config.forceColor"
          type="checkbox"
          class="w-4 h-4"
          @change="emit('change')"
        />
        <span class="text-sm text-cb-admin-text">文字色を固定</span>
        <input
          v-model="config.forcedColor"
          type="color"
          class="w-8 h-8 border border-cb-admin-border rounded cursor-pointer p-0.5"
          :disabled="!config.forceColor"
          :class="{ 'opacity-40': !config.forceColor }"
          @change="emit('change')"
        />
      </label>
    </div>
  </section>
</template>
