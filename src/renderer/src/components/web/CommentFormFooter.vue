<script setup lang="ts">
import { ref } from "vue";
import { useLocalStorage } from "@renderer/composables/useLocalStorage";
import BaseToggleButton from "./BaseToggleButton.vue";
import type { PostCommentParams } from "@renderer/api/client";
import { SIZES, PINS } from "@renderer/constants/commentOptions";
import type { CommentSize, PinPosition } from "@renderer/types";

const text = ref("");
const size = ref<CommentSize>("medium");
const pinPosition = ref<PinPosition>(null);
const DEFAULT_COLOR = "#ffffff";
const color = useLocalStorage("chatbullet_color");

if (color.value === null) {
  color.value = DEFAULT_COLOR;
}

const props = defineProps<{
  newCount: number;
  hasSendError: boolean;
  sendComment: (params: Omit<PostCommentParams, "author">) => Promise<boolean>;
}>();

const emit = defineEmits<{
  scrollToBottom: [];
  textKeydown: [e: KeyboardEvent];
}>();

async function handleSend(): Promise<void> {
  const trimmedText = text.value.trim();
  if (!trimmedText) {
    return;
  }
  text.value = "";
  const isSent = await props.sendComment({
    text: trimmedText,
    color: color.value ?? "#ffffff",
    size: size.value,
    pinPosition: pinPosition.value,
  });
  if (!isSent) {
    // 送信中に入力された続きも残す
    text.value = trimmedText + text.value;
  }
}

function handleKeydownEnter(e: KeyboardEvent) {
  if (e.isComposing) {
    return;
  }
  e.preventDefault();
  handleSend();
}
</script>

<template>
  <footer
    class="relative flex flex-col gap-2 p-3 bg-cb-surface flex-shrink-0"
  >
    <div
      v-if="newCount > 0"
      class="cb-new-banner absolute z-20 cursor-pointer select-none rounded-full px-4 py-1 text-xs font-bold text-cb-text-bright"
      @click="emit('scrollToBottom')"
    >
      ↓ {{ newCount }}件の新着
    </div>

    <p v-if="hasSendError" role="alert" class="text-xs text-cb-text-bright">
      送信できませんでした。接続を確認して、もう一度送信してください。
    </p>

    <input
      v-model="text"
      type="text"
      placeholder="メッセージを入力"
      maxlength="250"
      autocomplete="off"
      class="w-full rounded-md px-2.5 py-2 text-sm bg-cb-surface border border-cb-border-strong text-cb-text focus:outline-none focus:border-cb-accent"
      @keydown.enter="handleKeydownEnter"
      @keydown="emit('textKeydown', $event)"
    />

    <div class="flex gap-2 items-center">
      <div
        role="group"
        aria-label="サイズ"
        class="flex gap-px overflow-hidden rounded border border-cb-border bg-cb-border [&>button]:rounded-none [&>button]:border-0"
      >
        <BaseToggleButton
          v-for="opt in SIZES"
          :key="opt.value"
          :active="size === opt.value"
          @click="size = opt.value"
        >
          {{ opt.label }}
        </BaseToggleButton>
      </div>
      <div
        role="group"
        aria-label="位置"
        class="flex gap-px overflow-hidden rounded border border-cb-border bg-cb-border [&>button]:rounded-none [&>button]:border-0"
      >
        <BaseToggleButton
          v-for="opt in PINS"
          :key="String(opt.value)"
          :active="pinPosition === opt.value"
          @click="pinPosition = opt.value"
        >
          {{ opt.label }}
        </BaseToggleButton>
      </div>
      <input
        v-model="color"
        type="color"
        title="文字色"
        class="w-7 h-6 rounded cursor-pointer bg-cb-surface-2 border border-cb-border p-0.5"
      />
      <button
        type="button"
        class="ml-auto rounded-md px-3.5 py-1.5 text-sm font-bold flex-shrink-0 cursor-pointer text-cb-text-bright bg-cb-primary border-0"
        @click="handleSend"
      >
        送信
      </button>
    </div>

    <slot />
  </footer>
</template>
