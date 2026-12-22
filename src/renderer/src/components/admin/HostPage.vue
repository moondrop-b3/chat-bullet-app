<script setup lang="ts">
import ConnectionUrls from "./ConnectionUrls.vue";
import BulletSettings from "./BulletSettings.vue";
import CommentHistory from "./CommentHistory.vue";
import OverlaySettings from "./OverlaySettings.vue";
import BaseButton from "./BaseButton.vue";
import type { AppConfig } from "@renderer/types";

const props = defineProps<{
  localUrl: string;
  urls: {
    physical: Array<{ url: string; label: string }>;
    others: Array<{ url: string; label: string }>;
  };
}>();

const emit = defineEmits<{ stop: []; save: [] }>();
const config = defineModel<AppConfig>({ required: true });

function openChat(): void {
  window.open(props.localUrl, "chat-bullet-chat");
}
</script>

<template>
  <div class="flex flex-col h-screen overflow-hidden">
    <header
      class="flex items-center gap-3 px-5 py-3 border-b border-cb-admin-border bg-cb-admin-surface flex-shrink-0"
    >
      <h1 class="text-base font-bold text-cb-admin-text">Chat Bullet</h1>
      <div class="ml-auto">
        <BaseButton variant="outlined" color="danger" size="xs" @click="emit('stop')">
          配信を終了
        </BaseButton>
      </div>
    </header>

    <div class="flex-1 overflow-y-auto [scrollbar-width:none] p-5 space-y-5">
      <ConnectionUrls
        v-if="urls.physical.length > 0 || urls.others.length > 0"
        :urls="urls"
        @open-chat="openChat"
      />
      <BulletSettings v-model="config" @change="emit('save')" />
      <div class="space-y-3">
        <OverlaySettings />
        <CommentHistory />
      </div>
    </div>
  </div>
</template>
