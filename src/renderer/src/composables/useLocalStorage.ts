import { ref, computed } from "vue";
import type { WritableComputedRef } from "vue";
import type { AppConfig } from "@renderer/types";
import type { RapidStock } from "@renderer/types";

type LocalStorageMap = {
  chatbullet_author: string;
  chatbullet_color: string;
  chatbullet_guest_url: string;
  chatbullet_rapid_stocks: RapidStock[];
  chatbullet_app_config: AppConfig;
};

type LocalStorageKey = keyof LocalStorageMap;

const STRING_KEYS = [
  "chatbullet_author",
  "chatbullet_color",
  "chatbullet_guest_url",
] as const satisfies readonly LocalStorageKey[];
type StringKey = (typeof STRING_KEYS)[number];

function isStringKey(key: LocalStorageKey): key is StringKey {
  return (STRING_KEYS as readonly string[]).includes(key);
}

function readFromStorage<K extends LocalStorageKey>(key: K): LocalStorageMap[K] | null {
  const raw = localStorage.getItem(key);
  if (raw === null) {
    return null;
  }
  // localStorage は外部ストレージで実行時の型保証ができないため as を許容
  if (isStringKey(key)) {
    return raw as unknown as LocalStorageMap[K];
  }
  try {
    // JSON.parse の戻り値型は unknown のため as を許容
    return JSON.parse(raw) as unknown as LocalStorageMap[K];
  } catch {
    return null;
  }
}

export function useLocalStorage<K extends LocalStorageKey>(
  key: K,
): WritableComputedRef<LocalStorageMap[K] | null> {
  const stored = ref<LocalStorageMap[K] | null>(readFromStorage(key));
  return computed({
    get: () => stored.value,
    set: (newVal) => {
      stored.value = newVal;
      if (newVal === null) {
        localStorage.removeItem(key);
      } else if (isStringKey(key)) {
        localStorage.setItem(key, newVal as string);
      } else {
        localStorage.setItem(key, JSON.stringify(newVal));
      }
    },
  });
}
