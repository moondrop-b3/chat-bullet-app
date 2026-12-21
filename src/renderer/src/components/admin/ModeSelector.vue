<script setup lang="ts">
import { ref, watch } from "vue";
import { useLocalStorage } from "@renderer/composables/useLocalStorage";
import BaseButton from "./BaseButton.vue";

const props = withDefaults(
  defineProps<{
    initialPort?: number;
    connecting?: boolean;
    error?: string | null;
  }>(),
  {
    initialPort: 3001,
    connecting: false,
    error: null,
  },
);

const emit = defineEmits<{
  startHost: [data: { port: number }];
  startClient: [data: { hostIp: string; hostPort: number }];
}>();

const hostPort = ref(props.initialPort);
const guestUrlStored = useLocalStorage("chatbullet_guest_url");
const guestUrl = ref(guestUrlStored.value ?? "");

watch(guestUrl, (value) => {
  guestUrlStored.value = value.trim() ? value : null;
});

const DEFAULT_HTTP_PORT = 3001;
const MIN_PORT = 1024;
const MAX_PORT = 65535;

function parseGuestUrl(): { ip: string; port: number } | null {
  const trimmed = guestUrl.value.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const url = new URL(trimmed.includes("://") ? trimmed : `http://${trimmed}`);
    const ip = url.hostname;
    const port = url.port ? parseInt(url.port) : DEFAULT_HTTP_PORT;
    if (ip) {
      return { ip, port };
    }
  } catch {
    // fall through
  }
  return null;
}

const guestValid = (): boolean => parseGuestUrl() !== null;

function onStartHost(): void {
  const port = Number(hostPort.value);
  if (!port || port < MIN_PORT || port > MAX_PORT) {
    return;
  }
  emit("startHost", { port });
}

function onStartClient(): void {
  const parsed = parseGuestUrl();
  if (!parsed) {
    return;
  }
  emit("startClient", { hostIp: parsed.ip, hostPort: parsed.port });
}
</script>

<template>
  <div class="absolute inset-0 z-50 flex items-center justify-center bg-cb-admin-bg">
    <div class="w-full px-6 space-y-5">
      <h1 class="text-xl font-bold text-center text-cb-admin-text">Chat Bullet</h1>
      <p class="text-sm text-cb-admin-text-muted text-center">起動モードを選択してください</p>

      <!-- エラー表示 -->
      <div
        v-if="error"
        class="px-3 py-2 rounded bg-cb-admin-danger-bg border border-cb-admin-danger-border text-sm text-cb-admin-text"
      >
        {{ error }}
      </div>

      <!-- 接続中オーバーレイ -->
      <div
        v-if="connecting"
        class="absolute inset-0 flex flex-col items-center justify-center bg-cb-admin-bg/80 z-10 gap-3"
      >
        <div
          class="w-8 h-8 rounded-full border-2 border-cb-admin-primary border-t-transparent animate-spin"
        />
        <p class="text-sm text-cb-admin-text">接続を確認しています...</p>
      </div>

      <!-- Host -->
      <div class="space-y-2">
        <div class="flex items-center gap-2">
          <span class="text-sm text-cb-admin-text">ポート</span>
          <input
            v-model.number="hostPort"
            type="number"
            min="1024"
            max="65535"
            :disabled="connecting"
            class="flex-1 border border-cb-admin-border rounded px-3 py-2 text-sm text-cb-admin-text bg-cb-admin-surface-2 disabled:opacity-50"
          />
        </div>
        <BaseButton
          variant="tonal"
          color="primary"
          block
          class="py-3 font-semibold"
          :disabled="connecting"
          @click="onStartHost"
        >
          ホストとして起動
        </BaseButton>
      </div>

      <!-- Guest -->
      <div class="space-y-2 border-t border-cb-admin-border pt-4">
        <p class="text-sm font-medium text-cb-admin-text">ゲストとして参加</p>
        <input
          v-model="guestUrl"
          type="text"
          placeholder="http://192.168.1.1:3001"
          :disabled="connecting"
          class="w-full border border-cb-admin-border rounded px-3 py-2 text-sm text-cb-admin-text bg-cb-admin-surface-2 disabled:opacity-50"
          @keydown.enter="onStartClient"
        />
        <BaseButton
          variant="tonal"
          color="secondary"
          block
          class="py-2"
          :disabled="connecting || !guestValid()"
          @click="onStartClient"
        >
          参加
        </BaseButton>
      </div>
    </div>
  </div>
</template>
