export const IPC_CHANNELS = {
  APP_START_HOST: "app:start-host",
  APP_STOP_HOST: "app:stop-host",
  APP_START_CLIENT: "app:start-client",
  APP_STOP_CLIENT: "app:stop-client",
  OVERLAY_GET_DISPLAYS: "overlay:get-displays",
  OVERLAY_RESET_BOUNDS: "overlay:reset-bounds",
  OVERLAY_SET_DISPLAY: "overlay:set-display",
  OVERLAY_TOGGLE_VISIBLE: "overlay:toggle-visible",
  OVERLAY_TOGGLE_EDIT_MODE: "overlay:toggle-edit-mode",
  OVERLAY_END_EDIT_MODE: "overlay:end-edit-mode",
  CONFIG_GET: "config:get",
  CONFIG_SET: "config:set",
} as const;
