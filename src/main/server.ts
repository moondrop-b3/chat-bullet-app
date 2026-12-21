import express from "express";
import { createServer } from "http";
import type { Server } from "http";
import { createServerUrls, type ServerUrls } from "./serverUrls";
import { registerCommentRoutes } from "./api/comments";
import { registerStaticRoutes } from "./staticServer";
import { closeWebSocketServer, createWebSocketServer } from "./ws";

type StartHttpServerOptions = {
  port: number;
  devRendererPort?: number;
};

let server: Server | null = null;
let localOrigin: string | null = null;
let serverUrls: ServerUrls = { physical: [], others: [] };

export function getServerUrls(): ServerUrls {
  return serverUrls;
}

export function isLocalServerUrl(url: string): boolean {
  return localOrigin !== null && new URL(url).origin === localOrigin;
}

export function startHttpServer(options: StartHttpServerOptions): Promise<void> {
  if (server !== null) {
    return Promise.resolve();
  }

  const { port, devRendererPort } = options;
  const expressApp = express();
  server = createServer(expressApp);

  expressApp.use(express.json({ limit: "10kb" }));
  registerCommentRoutes(expressApp);
  registerStaticRoutes(expressApp, devRendererPort);

  serverUrls = createServerUrls(port);

  return new Promise((resolve, reject) => {
    server!.once("error", (err: NodeJS.ErrnoException) => {
      server = null;
      reject(err);
    });
    server!.listen(port, "0.0.0.0", () => {
      // listen 前に作ると、起動失敗のエラーが ws 側で未処理例外になる
      createWebSocketServer(server!);
      localOrigin = `http://127.0.0.1:${port}`;
      const GREEN = "\x1b[32m";
      const CYAN = "\x1b[36m";
      const DIM = "\x1b[2m";
      const BOLD = "\x1b[1m";
      const RESET = "\x1b[0m";
      console.log(
        `  ${GREEN}>${RESET}  ${BOLD}Local:${RESET}    ${CYAN}http://localhost:${port}${RESET}`,
      );
      for (const { url, label } of serverUrls.physical) {
        console.log(
          `  ${GREEN}>${RESET}  ${BOLD}Network:${RESET}  ${CYAN}${url}${RESET}  ${DIM}(${label})${RESET}`,
        );
      }
      for (const { url, label } of serverUrls.others) {
        console.log(
          `  ${GREEN}>${RESET}  ${BOLD}Other:${RESET}    ${CYAN}${url}${RESET}  ${DIM}(${label})${RESET}`,
        );
      }
      resolve();
    });
  });
}

export function stopHttpServer(): void {
  if (server === null) {
    return;
  }
  closeWebSocketServer();
  server.close();
  server.closeAllConnections();
  server = null;
  localOrigin = null;
}
