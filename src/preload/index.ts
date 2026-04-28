import { contextBridge, ipcRenderer } from "electron";
import { electronAPI } from "@electron-toolkit/preload";
import { IPC_CHANNELS } from "../shared/ipcChannels";
import { type AppConfig } from "../shared/appConfig";

const api = {
  getDisplays: (): Promise<
    {
      id: number;
      label: string;
      bounds: { x: number; y: number; width: number; height: number };
    }[]
  > => ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_GET_DISPLAYS),
  setDisplay: (displayId: number): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_SET_DISPLAY, displayId),
  getOverlayBounds: (): Promise<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null> => ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_GET_BOUNDS),
  setOverlayBounds: (bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_SET_BOUNDS, bounds),
  resetOverlayBounds: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_RESET_BOUNDS),
  toggleOverlayVisible: (): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_TOGGLE_VISIBLE),
  toggleEditMode: (): Promise<boolean> => ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_TOGGLE_EDIT_MODE),
  endEditMode: (confirm: boolean): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_END_EDIT_MODE, confirm),
  getConfig: (): Promise<AppConfig | null> => ipcRenderer.invoke(IPC_CHANNELS.CONFIG_GET),
  setConfig: (config: AppConfig): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.CONFIG_SET, config),
  onConfigUpdated: (cb: (config: AppConfig) => void): void => {
    ipcRenderer.on("config-updated", (_e, config) => cb(config as AppConfig));
  },
  startHost: (
    port: number,
  ): Promise<{
    physical: Array<{ url: string; label: string }>;
    others: Array<{ url: string; label: string }>;
  }> => ipcRenderer.invoke(IPC_CHANNELS.APP_START_HOST, port),
  stopHost: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.APP_STOP_HOST),
  startClient: (data: { hostIp: string; hostPort: number }): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.APP_START_CLIENT, data),
  onWsTarget: (cb: (url: string) => void): void => {
    ipcRenderer.on("ws-target", (_e, url) => cb(url as string));
  },
  onOverlayEditMode: (cb: (value: boolean) => void): void => {
    ipcRenderer.on("overlay-edit-mode", (_e, value) => cb(value as boolean));
  },
};

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld("electron", electronAPI);
    contextBridge.exposeInMainWorld("api", api);
  } catch (error) {
    console.error(error);
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI;
  // @ts-ignore (define in dts)
  window.api = api;
}
