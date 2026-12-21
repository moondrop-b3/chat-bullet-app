<script setup lang="ts">
import { ref, computed, useTemplateRef, onMounted, onUnmounted, nextTick } from "vue";
import { useWebSocket } from "@renderer/composables/useWebSocket";
import { WS_URL } from "./config";
import { useCommentLog } from "@renderer/composables/useCommentLog";
import { useCommentForm } from "@renderer/composables/useCommentForm";
import { getComments } from "@renderer/api/client";
import CommentFormFooter from "@renderer/components/web/CommentFormFooter.vue";
import RapidPanel from "@renderer/components/web/RapidPanel.vue";

const logAreaEl = useTemplateRef<HTMLElement>("logAreaEl");
const { comments, newCount, formatTime, scrollToBottom, onScroll, appendComment } =
  useCommentLog(logAreaEl);
const { author, hasSendError, sendComment } = useCommentForm();
const { onMessage, setTarget, disconnect } = useWebSocket();
onUnmounted(disconnect);

const hasAuthor = computed(() => (author.value ?? "").trim().length > 0);

const authorInput = ref(author.value ?? "");
const isEditing = ref(false);

function confirmAuthor() {
  const trimmed = authorInput.value.trim();
  if (!trimmed) {
    return;
  }
  author.value = trimmed;
  isEditing.value = false;
}

function startEdit() {
  authorInput.value = author.value ?? "";
  isEditing.value = true;
}

onMessage((msg) => {
  if (msg.type === "bullet") {
    appendComment(msg.comment);
  }
});

onMounted(async () => {
  setTarget(WS_URL);
  try {
    comments.value = await getComments();
  } catch (err) {
    console.error("Failed to load comments:", err);
  }
  await nextTick(scrollToBottom);
});
</script>

<template>
  <!-- 名前入力画面 -->
  <div
    v-if="!hasAuthor"
    class="h-screen bg-cb-bg-deep flex flex-col items-center justify-start pt-24 p-6 text-cb-text"
  >
    <div class="w-full max-w-sm">
      <h1 class="text-4xl font-bold text-cb-text-bright">Chat Bullet</h1>
      <p class="mt-2 text-cb-text-dim text-sm">名前を入力してチャットに参加</p>

      <div class="mt-8 flex items-center gap-2">
        <input
          v-model="authorInput"
          type="text"
          placeholder="名前を入力（必須）"
          maxlength="25"
          autocomplete="off"
          class="rounded-lg px-3 py-2 flex-1 bg-cb-surface-2 border border-cb-border-strong text-cb-text-bright text-sm focus:outline-none focus:border-cb-accent placeholder:text-cb-text-muted"
          @keyup.enter="confirmAuthor"
        />
        <button
          type="button"
          class="rounded-md px-3 py-2 text-sm font-bold bg-cb-accent text-cb-text-bright border-0 cursor-pointer flex-shrink-0"
          @click="confirmAuthor"
        >
          確定
        </button>
      </div>
    </div>
  </div>

  <!-- チャット画面 -->
  <div v-else class="h-screen flex flex-col bg-cb-bg text-cb-text">
    <header
      class="flex-shrink-0 flex items-center justify-between px-4 py-2.5 border-b border-cb-border bg-cb-surface"
    >
      <span class="text-sm font-semibold text-cb-text-bright">Chat Bullet</span>
      <div class="flex items-center gap-2">
        <template v-if="isEditing">
          <input
            v-model="authorInput"
            type="text"
            placeholder="名前を入力（必須）"
            maxlength="25"
            autocomplete="off"
            class="rounded-md px-2.5 py-1.5 text-sm bg-cb-surface-2 border border-cb-border text-cb-text w-44"
            @keyup.enter="confirmAuthor"
            @keyup.escape="isEditing = false"
          />
          <button
            type="button"
            class="rounded-md px-2.5 py-1.5 text-xs font-bold bg-cb-accent text-cb-text-bright border-0 cursor-pointer"
            @click="confirmAuthor"
          >
            確定
          </button>
          <button
            type="button"
            class="rounded-md px-2.5 py-1.5 text-xs text-cb-text-muted bg-transparent border border-cb-border cursor-pointer"
            @click="isEditing = false"
          >
            キャンセル
          </button>
        </template>
        <template v-else>
          <span class="text-sm text-cb-text-bright">{{ author }}</span>
          <button
            type="button"
            class="bg-transparent border-0 cursor-pointer text-xs text-cb-text-muted hover:text-cb-text px-1"
            @click="startEdit"
          >
            ✎
          </button>
        </template>
      </div>
    </header>

    <div
      ref="logAreaEl"
      class="flex-1 min-h-0 overflow-y-auto p-3 flex flex-col gap-1.5"
      @scroll="onScroll"
    >
      <div
        v-for="comment in comments"
        :key="comment.id"
        class="cb-comment-item rounded-md px-2.5 py-1.5 text-xs break-all"
      >
        <span class="cb-comment-time tabular-nums mr-1">{{ formatTime(comment.createdAt) }}</span>
        <span
          class="font-bold"
          :style="{ color: comment.color || 'var(--color-primary)' }"
          :title="comment.author"
          >{{ comment.author }}</span
        >
        <span class="cb-comment-text">: {{ comment.text }}</span>
      </div>
    </div>

    <RapidPanel @send="sendComment" />

    <CommentFormFooter
      :new-count="newCount"
      :has-send-error="hasSendError"
      :send-comment="sendComment"
      @scroll-to-bottom="scrollToBottom"
    />
  </div>
</template>
