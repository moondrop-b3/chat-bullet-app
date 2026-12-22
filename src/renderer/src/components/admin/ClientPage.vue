<script setup lang="ts">
import BulletSettings from "./BulletSettings.vue";
import OverlaySettings from "./OverlaySettings.vue";
import BaseButton from "./BaseButton.vue";
import type { AppConfig } from "@renderer/types";

const emit = defineEmits<{ leave: []; save: [] }>();
const config = defineModel<AppConfig>({ required: true });
</script>

<template>
  <div class="flex flex-col h-screen overflow-hidden">
    <header
      class="flex items-center gap-3 px-5 py-3 border-b border-cb-admin-border bg-cb-admin-surface flex-shrink-0"
    >
      <h1 class="text-base font-bold text-cb-admin-text">Chat Bullet</h1>
      <span class="text-xs text-cb-admin-text-muted">ゲストモード</span>
      <div class="ml-auto">
        <BaseButton variant="outlined" size="xs" @click="emit('leave')"> ホームに戻る </BaseButton>
      </div>
    </header>

    <div class="flex-1 overflow-y-auto [scrollbar-width:none] p-5 space-y-5">
      <BulletSettings v-model="config" @change="emit('save')" />
      <OverlaySettings />
    </div>
  </div>
</template>
