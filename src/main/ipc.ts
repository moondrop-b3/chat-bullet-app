import { ipcMain, screen, BrowserWindow } from "electron";
import { getServerUrls, startHttpServer, stopHttpServer } from "./server";
import { IPC_CHANNELS } from "../shared/ipcChannels";
import { type AppConfig, isAppConfig } from "../shared/appConfig";
import { toggleOverlayEditMode, endOverlayEditMode, resetEditModeState } from "./overlayState";

const DEFAULT_HTTP_PORT = 3001;
const MIN_PORT = 1024;
const MAX_PORT = 65535;
const DEFAULT_VITE_PORT = 5173;

let configCache: AppConfig | null = null;

export function registerIpcHandlers(getOverlayWindow: () => BrowserWindow | null): void {
  ipcMain.handle(IPC_CHANNELS.APP_START_HOST, async (_event, port: unknown) => {
    const resolvedPort =
      typeof port === "number" && port >= MIN_PORT && port <= MAX_PORT ? port : DEFAULT_HTTP_PORT;
    const rendererUrl = process.env["ELECTRON_RENDERER_URL"];
    const devRendererPort = rendererUrl
      ? parseInt(new URL(rendererUrl).port) || DEFAULT_VITE_PORT
      : undefined;
    try {
      await startHttpServer({ port: resolvedPort, devRendererPort });
    } catch (err) {
      // Node の例外は unknown 型のため Errno 系へ as を許容
      const nodeErr = err as NodeJS.ErrnoException;
      const msg =
        nodeErr.code === "EADDRINUSE"
          ? `ポート ${resolvedPort} はすでに使用中です`
          : (nodeErr.message ?? "サーバー起動に失敗しました");
      throw new Error(msg);
    }
    getOverlayWindow()?.webContents.send("ws-target", `ws://127.0.0.1:${resolvedPort}`);
    return getServerUrls();
  });

  ipcMain.handle(IPC_CHANNELS.APP_STOP_HOST, () => {
    stopHttpServer();
  });

  ipcMain.handle(IPC_CHANNELS.APP_START_CLIENT, (_event, data: unknown) => {
    if (typeof data !== "object" || data === null) {
      return;
    }
    // IPC 引数は外部入力 (unknown) のため as を許容
    const { hostIp, hostPort } = data as Record<string, unknown>;
    if (typeof hostIp !== "string" || hostIp.trim() === "") {
      return;
    }
    const port = typeof hostPort === "number" ? hostPort : DEFAULT_HTTP_PORT;
    getOverlayWindow()?.webContents.send("ws-target", `ws://${hostIp.trim()}:${port}`);
  });

  ipcMain.handle(IPC_CHANNELS.APP_STOP_CLIENT, () => {
    getOverlayWindow()?.webContents.send("ws-target", null);
  });

  ipcMain.handle(IPC_CHANNELS.OVERLAY_GET_DISPLAYS, () => {
    return screen.getAllDisplays().map((display) => ({
      id: display.id,
      label: display.label || `ディスプレイ ${display.id}`,
      bounds: display.bounds,
    }));
  });

  ipcMain.handle(IPC_CHANNELS.OVERLAY_GET_BOUNDS, () => {
    const win = getOverlayWindow();
    if (!win) {
      return null;
    }
    return win.getBounds();
  });

  ipcMain.handle(IPC_CHANNELS.OVERLAY_SET_BOUNDS, (_event, bounds: unknown) => {
    if (typeof bounds !== "object" || bounds === null) {
      return;
    }
    // IPC 引数は外部入力 (unknown) のため as を許容
    const { x, y, width, height } = bounds as Record<string, unknown>;
    if (
      typeof x !== "number" ||
      typeof y !== "number" ||
      typeof width !== "number" ||
      typeof height !== "number"
    ) {
      return;
    }
    getOverlayWindow()?.setBounds({
      x: Math.round(x),
      y: Math.round(y),
      width: Math.round(width),
      height: Math.round(height),
    });
  });

  ipcMain.handle(IPC_CHANNELS.OVERLAY_RESET_BOUNDS, () => {
    const win = getOverlayWindow();
    if (!win) {
      return;
    }
    const displayId = screen.getDisplayMatching(win.getBounds()).id;
    const target =
      screen.getAllDisplays().find((display) => display.id === displayId) ??
      screen.getPrimaryDisplay();
    const { x, y, width, height } = target.bounds;
    win.setBounds({ x, y, width, height });
  });

  ipcMain.handle(IPC_CHANNELS.OVERLAY_SET_DISPLAY, (_event, displayId: unknown) => {
    if (typeof displayId !== "number") {
      return;
    }
    const target = screen.getAllDisplays().find((display) => display.id === displayId);
    if (!target) {
      return;
    }
    const { x, y, width, height } = target.bounds;
    getOverlayWindow()?.setBounds({ x, y, width, height });
  });

  ipcMain.handle(IPC_CHANNELS.CONFIG_GET, () => {
    return configCache;
  });

  ipcMain.handle(IPC_CHANNELS.CONFIG_SET, (event, incoming: unknown) => {
    if (!isAppConfig(incoming)) {
      return;
    }
    configCache = incoming;
    const senderId = event.sender.id;
    for (const window of BrowserWindow.getAllWindows()) {
      if (window.webContents.id !== senderId) {
        window.webContents.send("config-updated", incoming);
      }
    }
  });

  ipcMain.handle(IPC_CHANNELS.OVERLAY_TOGGLE_VISIBLE, () => {
    const win = getOverlayWindow();
    if (!win) {
      return false;
    }
    if (win.isVisible()) {
      win.hide();
      return false;
    } else {
      resetEditModeState();
      win.setIgnoreMouseEvents(true, { forward: true });
      win.setResizable(false);
      win.setMovable(false);
      win.show();
      return true;
    }
  });

  ipcMain.handle(IPC_CHANNELS.OVERLAY_TOGGLE_EDIT_MODE, () => {
    const win = getOverlayWindow();
    if (!win) {
      return false;
    }
    return toggleOverlayEditMode(win);
  });

  ipcMain.handle(IPC_CHANNELS.OVERLAY_END_EDIT_MODE, (_event, confirm: unknown) => {
    const win = getOverlayWindow();
    if (!win) {
      return;
    }
    endOverlayEditMode(win, confirm === true);
  });
}
