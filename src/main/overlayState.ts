import { BrowserWindow, screen } from "electron";

type Bounds = { x: number; y: number; width: number; height: number };

let isEditModeEnabled = false;
let editModeOriginalBounds: Bounds | null = null;

export function toggleOverlayEditMode(overlayWin: BrowserWindow): boolean {
  isEditModeEnabled = !isEditModeEnabled;
  if (isEditModeEnabled) {
    editModeOriginalBounds = overlayWin.getBounds();
    overlayWin.setIgnoreMouseEvents(false);
    overlayWin.setResizable(true);
    overlayWin.setMovable(true);
  } else {
    overlayWin.setIgnoreMouseEvents(true, { forward: true });
    overlayWin.setResizable(false);
    overlayWin.setMovable(false);
    editModeOriginalBounds = null;
  }
  BrowserWindow.getAllWindows().forEach((win) => {
    win.webContents.send("overlay-edit-mode", isEditModeEnabled);
  });
  return isEditModeEnabled;
}

export function endOverlayEditMode(overlayWin: BrowserWindow, confirm: boolean): void {
  if (!confirm && editModeOriginalBounds !== null) {
    overlayWin.setBounds(editModeOriginalBounds);
  }
  isEditModeEnabled = false;
  editModeOriginalBounds = null;
  overlayWin.setIgnoreMouseEvents(true, { forward: true });
  overlayWin.setResizable(false);
  overlayWin.setMovable(false);
  BrowserWindow.getAllWindows().forEach((win) => {
    win.webContents.send("overlay-edit-mode", false);
  });
}

export function resetOverlay(overlayWin: BrowserWindow): void {
  endOverlayEditMode(overlayWin, true);
  overlayWin.setBounds(screen.getPrimaryDisplay().bounds);
  overlayWin.showInactive();
}

export function resetEditModeState(): void {
  isEditModeEnabled = false;
  editModeOriginalBounds = null;
}
