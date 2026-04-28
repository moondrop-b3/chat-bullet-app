<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import BaseToggleButton from "./BaseToggleButton.vue";
import { useLocalStorage } from "@renderer/composables/useLocalStorage";
import type { PostCommentParams } from "@renderer/api/client";
import type { CommentSize, PinPosition } from "@renderer/types";
import type { RapidStock } from "@renderer/types";
import { SIZES, PINS } from "@renderer/constants/commentOptions";

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
] as const;

const emit = defineEmits<{
  send: [params: Omit<PostCommentParams, "author">];
}>();

const isVisible = ref(false);
const konamiBuffer: string[] = [];

const stocks = useLocalStorage("chatbullet_rapid_stocks");
const newLabel = ref("");
const newText = ref("");
const newColor = ref("#ffffff");
const newSize = ref<CommentSize>("medium");
const newPin = ref<PinPosition>(null);

function sendStock(stock: RapidStock) {
  emit("send", { text: stock.text, color: stock.color, size: stock.size, pinPosition: stock.pin });
}

function addStock() {
  const label = newLabel.value.trim();
  const text = newText.value.trim();
  if (!label || !text) {
    return;
  }
  stocks.value = [
    ...(stocks.value ?? []),
    { label, text, color: newColor.value, size: newSize.value, pin: newPin.value },
  ];
  newLabel.value = "";
  newText.value = "";
}

function deleteStock(index: number) {
  stocks.value = (stocks.value ?? []).filter((_, i) => i !== index);
}

function onKeydown(e: KeyboardEvent) {
  konamiBuffer.push(e.key);
  if (konamiBuffer.length > KONAMI.length) {
    konamiBuffer.shift();
  }
  if (konamiBuffer.length === KONAMI.length && konamiBuffer.every((key, i) => key === KONAMI[i])) {
    isVisible.value = !isVisible.value;
    konamiBuffer.length = 0;
  }
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <div v-show="isVisible" class="flex flex-col gap-2 p-3 bg-cb-bg border-t border-cb-surface-2">
    <div class="flex flex-wrap gap-1.5 items-center">
      <div v-for="(stock, i) in stocks" :key="i" class="relative inline-flex items-center">
        <button
          type="button"
          class="rounded pr-5 pl-2 py-0.5 text-xs cursor-pointer bg-cb-surface border border-cb-border"
          :style="{ color: stock.color }"
          @click="sendStock(stock)"
        >
          {{ stock.label }}
        </button>
        <button
          type="button"
          class="absolute right-0.5 top-1/2 -translate-y-1/2 px-0.5 text-xs leading-none cursor-pointer bg-transparent border-0 text-cb-text-muted"
          @click="deleteStock(i)"
        >
          ×
        </button>
      </div>
    </div>

    <div class="flex flex-wrap gap-1.5 items-center">
      <input
        v-model="newLabel"
        type="text"
        placeholder="ラベル"
        maxlength="10"
        class="rounded px-2 py-1 text-xs w-[70px] bg-cb-surface-2 border border-cb-border text-cb-text"
      />
      <input
        v-model="newText"
        type="text"
        placeholder="送信テキスト"
        maxlength="250"
        class="flex-1 min-w-20 rounded px-2 py-1 text-xs bg-cb-surface-2 border border-cb-border text-cb-text"
      />
      <input
        v-model="newColor"
        type="color"
        class="w-8 h-7 rounded cursor-pointer bg-cb-surface-2 border border-cb-border p-px"
      />
      <BaseToggleButton
        v-for="opt in SIZES"
        :key="opt.value"
        :active="newSize === opt.value"
        @click="newSize = opt.value"
        >{{ opt.label }}</BaseToggleButton
      >
      <BaseToggleButton
        v-for="opt in PINS"
        :key="String(opt.value)"
        :active="newPin === opt.value"
        @click="newPin = opt.value"
        >{{ opt.label }}</BaseToggleButton
      >
      <button
        type="button"
        class="rounded-md px-3 py-1 text-sm cursor-pointer bg-cb-surface-dark text-cb-text border-0"
        @click="addStock"
      >
        ＋追加
      </button>
    </div>
  </div>
</template>
