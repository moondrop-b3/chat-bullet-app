<script setup lang="ts">
import { ref, onMounted, onUnmounted, useTemplateRef } from "vue";
import EditModeOverlay from "@renderer/components/overlay/EditModeOverlay.vue";
import { useWebSocket } from "@renderer/composables/useWebSocket";
import { useAppConfig } from "@renderer/composables/useAppConfig";
import { useBullets } from "@renderer/composables/useBullets";

const overlayEl = useTemplateRef<HTMLElement>("overlayEl");
const pinnedTopEl = useTemplateRef<HTMLElement>("pinnedTopEl");
const pinnedBottomEl = useTemplateRef<HTMLElement>("pinnedBottomEl");

const { config, load: loadConfig, subscribeRemote } = useAppConfig();
const { setTarget, clearTarget, onMessage, disconnect } = useWebSocket();
const { addComment, destroy } = useBullets(
  overlayEl,
  pinnedTopEl,
  pinnedBottomEl,
  () => config.value,
);

const isEditMode = ref(false);

onMessage((msg) => {
  if (msg.type === "bullet") {
    addComment(msg.comment);
  }
});

onMounted(async () => {
  await loadConfig();
  subscribeRemote();
  setTarget(`ws://127.0.0.1:${config.value.httpPort}`);
  window.api.onWsTarget((url) => {
    if (url === null) {
      clearTarget();
      return;
    }
    setTarget(url, { retry: true });
  });
  window.api.onOverlayEditMode((enabled) => {
    isEditMode.value = enabled;
  });
});

function confirmEdit(): void {
  window.api.endEditMode(true);
}
function cancelEdit(): void {
  window.api.endEditMode(false);
}

onUnmounted(() => {
  disconnect();
  destroy();
});
</script>

<template>
  <div class="w-screen h-screen overflow-hidden bg-transparent relative">
    <EditModeOverlay v-if="isEditMode" @confirm="confirmEdit" @cancel="cancelEdit" />
    <div
      ref="pinnedTopEl"
      class="absolute left-0 right-0 top-0 flex flex-col items-center p-4 gap-1 pointer-events-none"
    />
    <div ref="overlayEl" class="absolute inset-0 overflow-hidden pointer-events-none" />
    <div
      ref="pinnedBottomEl"
      class="absolute left-0 right-0 bottom-0 flex flex-col-reverse items-center p-4 gap-1 pointer-events-none"
    />
  </div>
</template>
