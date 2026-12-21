<script setup lang="ts">
import { ref, onMounted } from "vue";
import ModeSelector from "@renderer/components/admin/ModeSelector.vue";
import HostPage from "@renderer/components/admin/HostPage.vue";
import ClientPage from "@renderer/components/admin/ClientPage.vue";
import { useAppConfig } from "@renderer/composables/useAppConfig";
import { testWsConnection } from "@renderer/utils/wsUtils";

type AppMode = "select" | "host" | "client";

const appMode = ref<AppMode>("select");
const serverUrls = ref<{
  physical: Array<{ url: string; label: string }>;
  others: Array<{ url: string; label: string }>;
}>({ physical: [], others: [] });
const localUrl = ref("");
const isConnecting = ref(false);
const modeError = ref<string | null>(null);

const { config, load: loadConfig, save: saveConfig, pushCurrent } = useAppConfig();

onMounted(async () => {
  await loadConfig();
  pushCurrent();
});

async function startHost(data: { port: number }): Promise<void> {
  isConnecting.value = true;
  modeError.value = null;
  try {
    serverUrls.value = await window.api.startHost(data.port);
    localUrl.value = `http://127.0.0.1:${data.port}`;
    appMode.value = "host";
  } catch (err) {
    modeError.value = err instanceof Error ? err.message : "サーバー起動に失敗しました";
  } finally {
    isConnecting.value = false;
  }
}

async function stopHost(): Promise<void> {
  await window.api.stopHost();
  serverUrls.value = { physical: [], others: [] };
  appMode.value = "select";
}

async function startClient(data: { hostIp: string; hostPort: number }): Promise<void> {
  isConnecting.value = true;
  modeError.value = null;
  try {
    await testWsConnection(`ws://${data.hostIp}:${data.hostPort}`);
    await window.api.startClient(data);
    appMode.value = "client";
  } catch (err) {
    modeError.value = err instanceof Error ? err.message : "接続できませんでした";
  } finally {
    isConnecting.value = false;
  }
}

async function leaveClient(): Promise<void> {
  await window.api.stopClient();
  appMode.value = "select";
  modeError.value = null;
}
</script>

<template>
  <div class="h-screen bg-cb-admin-bg accent-cb-admin-primary [color-scheme:dark]">
    <ModeSelector
      v-if="appMode === 'select'"
      :initial-port="config.httpPort"
      :connecting="isConnecting"
      :error="modeError"
      @start-host="startHost"
      @start-client="startClient"
    />
    <HostPage
      v-else-if="appMode === 'host'"
      v-model="config"
      :urls="serverUrls"
      :local-url="localUrl"
      @stop="stopHost"
      @save="saveConfig"
    />
    <ClientPage
      v-else-if="appMode === 'client'"
      v-model="config"
      @leave="leaveClient"
      @save="saveConfig"
    />
  </div>
</template>
