<script setup lang="ts">
import { ref } from "vue";
import BaseButton from "./BaseButton.vue";

const CONFIRM_TIMEOUT_MS = 3000;

const isConfirming = ref(false);
let confirmTimer: ReturnType<typeof setTimeout> | undefined;

async function onClick(): Promise<void> {
  clearTimeout(confirmTimer);
  isConfirming.value = !isConfirming.value;
  if (isConfirming.value) {
    confirmTimer = setTimeout(() => {
      isConfirming.value = false;
    }, CONFIRM_TIMEOUT_MS);
    return;
  }
  await window.api.clearComments();
}
</script>

<template>
  <div class="flex items-center justify-between gap-3 text-sm text-cb-admin-text">
    <span>コメント履歴</span>
    <BaseButton
      variant="outlined"
      :color="isConfirming ? 'danger' : 'secondary'"
      size="xs"
      @click="onClick"
    >
      {{ isConfirming ? "本当に消す？" : "すべて消す" }}
    </BaseButton>
  </div>
</template>
