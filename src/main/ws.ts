import type { Server } from "http";
import { WebSocketServer, WebSocket } from "ws";

let wss: WebSocketServer | null = null;

export function createWebSocketServer(server: Server): void {
  if (wss !== null) {
    return;
  }
  wss = new WebSocketServer({ server });
}

export function broadcastWebSocketMessage(data: unknown): void {
  if (wss === null) {
    return;
  }
  const json = JSON.stringify(data);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(json);
    }
  }
}

export function closeWebSocketServer(): void {
  if (wss === null) {
    return;
  }
  // close() は接続済みクライアントを切断しないため、明示的に切る
  for (const client of wss.clients) {
    client.terminate();
  }
  wss.close();
  wss = null;
}
