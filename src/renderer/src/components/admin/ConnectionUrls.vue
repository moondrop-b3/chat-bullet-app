<script setup lang="ts">
import { ref } from "vue";

const COPY_FEEDBACK_MS = 1500;

defineProps<{
  urls: {
    physical: Array<{ url: string; label: string }>;
    others: Array<{ url: string; label: string }>;
  };
}>();

const showOthers = ref(false);
const copiedUrl = ref<string | null>(null);

async function copyUrl(url: string): Promise<void> {
  await navigator.clipboard.writeText(url);
  copiedUrl.value = url;
  setTimeout(() => {
    copiedUrl.value = null;
  }, COPY_FEEDBACK_MS);
}
</script>

<template>
  <section class="space-y-2">
    <h2 class="text-base font-semibold text-cb-admin-text">接続URL</h2>
    <div class="space-y-1">
      <div v-for="entry in urls.physical" :key="entry.url" class="flex items-center gap-2">
        <span class="text-xs text-cb-admin-text-muted w-16 flex-shrink-0">{{ entry.label }}</span>
        <a
          :href="entry.url"
          target="_blank"
          class="text-sm text-cb-admin-primary hover:underline font-mono break-all"
        >{{ entry.url }}</a>
        <button
          class="text-xs text-cb-admin-text-muted hover:text-cb-admin-text flex-shrink-0 border border-cb-admin-border rounded px-1.5 py-0.5"
          :title="copiedUrl === entry.url ? 'コピーしました' : 'URLをコピー'"
          @click="copyUrl(entry.url)"
        >
          {{ copiedUrl === entry.url ? "✓" : "コピー" }}
        </button>
      </div>

      <div v-if="urls.others.length > 0" class="pt-1">
        <button
          class="text-xs text-cb-admin-text-muted hover:text-cb-admin-text"
          @click="showOthers = !showOthers"
        >
          {{ showOthers ? "▲ 閉じる" : `▼ その他のIP (${urls.others.length}件)` }}
        </button>
        <div v-if="showOthers" class="mt-1 space-y-1">
          <div v-for="entry in urls.others" :key="entry.url" class="flex items-center gap-2">
            <span class="text-xs text-cb-admin-text-muted w-16 flex-shrink-0">{{ entry.label }}</span>
            <a
              :href="entry.url"
              target="_blank"
              class="text-sm text-cb-admin-text-muted hover:underline font-mono break-all"
            >{{ entry.url }}</a>
            <button
              class="text-xs text-cb-admin-text-muted hover:text-cb-admin-text flex-shrink-0 border border-cb-admin-border rounded px-1.5 py-0.5"
              :title="copiedUrl === entry.url ? 'コピーしました' : 'URLをコピー'"
              @click="copyUrl(entry.url)"
            >
              {{ copiedUrl === entry.url ? "✓" : "コピー" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
