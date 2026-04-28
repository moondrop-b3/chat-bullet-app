import { ref } from "vue";
import type { AppConfig } from "@renderer/types";
import { DEFAULT_CONFIG } from "@renderer/types";
import { useLocalStorage } from "./useLocalStorage";

export function useAppConfig() {
  const stored = useLocalStorage("chatbullet_app_config");
  const config = ref<AppConfig>({
    ...DEFAULT_CONFIG,
    ...(stored.value ?? {}),
  });

  async function load(): Promise<void> {
    if (stored.value !== null) {
      config.value = { ...DEFAULT_CONFIG, ...stored.value };
      return;
    }
    const remote = await window.api.getConfig();
    if (remote !== null) {
      config.value = { ...DEFAULT_CONFIG, ...remote };
    }
  }

  function save(): void {
    stored.value = { ...config.value };
    window.api.setConfig({ ...config.value });
  }

  function pushCurrent(): void {
    window.api.setConfig({ ...config.value });
  }

  function applyRemote(incoming: AppConfig): void {
    config.value = { ...DEFAULT_CONFIG, ...incoming };
  }

  function subscribeRemote(): void {
    window.api.onConfigUpdated(applyRemote);
  }

  return { config, load, save, pushCurrent, subscribeRemote };
}
