export type CommentSize = "small" | "medium" | "large";
export type PinPosition = "top" | "bottom" | null;

export type Comment = {
  id: number;
  text: string;
  author: string;
  color?: string;
  pinPosition?: PinPosition;
  size?: CommentSize;
  createdAt: number;
};

import type { AppConfig } from "../../shared/appConfig";
export type { AppConfig };

export type RapidStock = {
  label: string;
  text: string;
  color: string;
  size: CommentSize;
  pin: PinPosition;
};

export type DisplayBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type DisplayInfo = {
  id: number;
  label: string;
  bounds: DisplayBounds;
};

export type WsMessage =
  | { type: "bullet"; comment: Comment }
  | { type: "editMode"; enabled: boolean };

export type WindowApi = {
  getDisplays: () => Promise<DisplayInfo[]>;
  setDisplay: (displayId: number) => Promise<void>;
  getOverlayBounds: () => Promise<DisplayBounds | null>;
  setOverlayBounds: (bounds: DisplayBounds) => Promise<void>;
  resetOverlayBounds: () => Promise<void>;
  toggleOverlayVisible: () => Promise<boolean>;
  toggleEditMode: () => Promise<boolean>;
  endEditMode: (confirm: boolean) => Promise<void>;
  getConfig: () => Promise<AppConfig | null>;
  setConfig: (config: AppConfig) => Promise<void>;
  onConfigUpdated: (cb: (config: AppConfig) => void) => void;
  startHost: (port: number) => Promise<{
    physical: Array<{ url: string; label: string }>;
    others: Array<{ url: string; label: string }>;
  }>;
  stopHost: () => Promise<void>;
  startClient: (data: { hostIp: string; hostPort: number }) => Promise<void>;
  stopClient: () => Promise<void>;
  onWsTarget: (cb: (url: string | null) => void) => void;
  onOverlayEditMode: (cb: (value: boolean) => void) => void;
};

declare global {
  interface Window {
    api: WindowApi;
  }
}

export { DEFAULT_CONFIG } from "../../shared/appConfig";
