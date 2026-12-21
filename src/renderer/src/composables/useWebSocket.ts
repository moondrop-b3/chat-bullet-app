import type { WsMessage } from "@renderer/types";

type MessageHandler = (msg: WsMessage) => void;

const CLIENT_RETRY_MS = 30_000;
const RECONNECT_DELAY_MS = 3000;

function isWsMessage(value: unknown): value is WsMessage {
  return (
    typeof value === "object" && value !== null && "type" in value && typeof value.type === "string"
  );
}

export function useWebSocket() {
  const handlers = new Set<MessageHandler>();
  let ws: WebSocket | null = null;
  let wsTarget = "";
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let retryDeadline: number | null = null;
  let isDestroyed = false;
  let forceReconnect = false;

  function connect(): void {
    if (isDestroyed || !wsTarget) {
      return;
    }
    ws = new WebSocket(wsTarget);

    ws.addEventListener("open", () => {
      retryDeadline = null;
    });

    ws.addEventListener("close", () => {
      ws = null;
      if (isDestroyed || !wsTarget) {
        return;
      }
      if (retryDeadline !== null && Date.now() > retryDeadline) {
        retryDeadline = null;
        return;
      }
      if (forceReconnect) {
        forceReconnect = false;
        connect();
        return;
      }
      reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
    });

    ws.addEventListener("error", () => {
      ws?.close();
    });

    ws.addEventListener("message", (event: MessageEvent) => {
      try {
        const parsed: unknown = JSON.parse(String(event.data));
        if (!isWsMessage(parsed)) {
          return;
        }
        handlers.forEach((handler) => {
          handler(parsed);
        });
      } catch {
        // 不正なメッセージは無視する
      }
    });
  }

  function setTarget(url: string, opts?: { retry?: boolean }): void {
    wsTarget = url;
    if (opts?.retry) {
      retryDeadline = Date.now() + CLIENT_RETRY_MS;
    }
    if (ws !== null) {
      forceReconnect = true;
      ws.close();
    } else {
      if (reconnectTimer !== null) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      connect();
    }
  }

  function clearTarget(): void {
    wsTarget = "";
    retryDeadline = null;
    forceReconnect = false;
    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    ws?.close();
  }

  function onMessage(handler: MessageHandler): void {
    handlers.add(handler);
  }

  function disconnect(): void {
    isDestroyed = true;
    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    ws?.close();
    ws = null;
  }

  return { setTarget, clearTarget, onMessage, disconnect };
}
