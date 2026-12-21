import { app, shell, BrowserWindow, screen } from "electron";
import { join } from "path";
import { electronApp, optimizer, is } from "@electron-toolkit/utils";
import { registerIpcHandlers } from "./ipc";
import { isLocalServerUrl, stopHttpServer } from "./server";

// Chromium GPUスタックが環境によって不安定になるため、回避策として無効化
// 再発防止のため恒久対応（必要ならプロダクションで設定化も可）
app.disableHardwareAcceleration();

app.commandLine.appendSwitch("disable-renderer-backgrounding");
app.commandLine.appendSwitch("disable-background-timer-throttling");

let overlayWindow: BrowserWindow | null = null;

function createAdminWindow(): BrowserWindow {
  const adminWindow = new BrowserWindow({
    width: 360,
    height: 440,
    show: false,
    backgroundColor: "#18181b",
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
    },
  });

  adminWindow.once("ready-to-show", () => {
    adminWindow.show();
    createOverlayWindow();
  });

  adminWindow.webContents.setWindowOpenHandler((details) => {
    if (isLocalServerUrl(details.url)) {
      return {
        action: "allow",
        overrideBrowserWindowOptions: {
          width: 375,
          height: 590,
          autoHideMenuBar: true,
          backgroundColor: "#18181b",
          // 管理画面の preload（window.api）を引き継がせない
          webPreferences: { preload: undefined },
        },
      };
    }
    shell.openExternal(details.url);
    return { action: "deny" };
  });

  if (is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    adminWindow.loadURL(`${process.env["ELECTRON_RENDERER_URL"]}/src/pages/admin/index.html`);
  } else {
    adminWindow.loadFile(join(__dirname, "../renderer/src/pages/admin/index.html"));
  }

  return adminWindow;
}

function createOverlayWindow(): BrowserWindow {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { x, y, width, height } = primaryDisplay.bounds;

  overlayWindow = new BrowserWindow({
    x,
    y,
    width,
    height,
    show: false,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      backgroundThrottling: false,
    },
  });

  overlayWindow.setIgnoreMouseEvents(true, { forward: true });
  overlayWindow.setAlwaysOnTop(true, "screen-saver");

  overlayWindow.on("ready-to-show", () => {
    overlayWindow?.show();
  });

  if (is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    overlayWindow.loadURL(`${process.env["ELECTRON_RENDERER_URL"]}/src/pages/overlay/index.html`);
  } else {
    overlayWindow.loadFile(join(__dirname, "../renderer/src/pages/overlay/index.html"));
  }

  return overlayWindow;
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId("com.electron");

  app.on("browser-window-created", (_, window) => {
    optimizer.watchWindowShortcuts(window);
  });

  registerIpcHandlers(() => overlayWindow);

  const adminWindow = createAdminWindow();
  adminWindow.on("closed", () => {
    app.quit();
  });

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createAdminWindow();
      createOverlayWindow();
    }
  });
});

app.on("window-all-closed", () => {
  stopHttpServer();
  if (process.platform !== "darwin") {
    app.quit();
  }
});
