const proto = location.protocol === "https:" ? "wss:" : "ws:";

export const API_BASE = "";
export const WS_URL = `${proto}//${location.host}`;
