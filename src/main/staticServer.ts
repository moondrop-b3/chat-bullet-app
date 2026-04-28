import express from "express";
import { join } from "path";
import { request as httpRequest } from "http";
import type { Express } from "express";

const WEB_ENTRY_PATH = "/src/pages/web";
const XSS_ENTRY_PATH = "/src/pages/xss";

function resolveVitePath(reqPath: string, reqUrl: string | undefined): string {
  if (reqPath === "/") {
    return `${WEB_ENTRY_PATH}/index.html`;
  }

  if (reqPath === "/xss") {
    return `${XSS_ENTRY_PATH}/index.html`;
  }

  if (reqPath === "/main.ts" || reqPath === "/main.js" || reqPath === "/style.css") {
    return `${WEB_ENTRY_PATH}${reqUrl ?? reqPath}`;
  }

  if (reqPath.startsWith("/xss/")) {
    const suffix = reqUrl?.slice("/xss".length) ?? reqPath.slice("/xss".length);
    return `${XSS_ENTRY_PATH}${suffix}`;
  }

  return reqUrl ?? reqPath;
}

export function registerStaticRoutes(expressApp: Express, devRendererPort?: number): void {
  if (devRendererPort) {
    expressApp.use((req, res) => {
      const vitePath = resolveVitePath(req.path, req.url);
      const proxyReq = httpRequest(
        {
          hostname: "127.0.0.1",
          port: devRendererPort,
          path: vitePath,
          method: req.method,
          headers: { ...req.headers, host: `127.0.0.1:${devRendererPort}` },
        },
        (proxyRes) => {
          res.status(proxyRes.statusCode ?? 200);
          for (const [headerName, headerValue] of Object.entries(proxyRes.headers)) {
            if (headerValue !== undefined) {
              res.setHeader(headerName, headerValue as string | string[]);
            }
          }
          proxyRes.pipe(res);
        },
      );
      proxyReq.on("error", () => {
        if (!res.headersSent) {
          res.status(502).end();
        }
      });
      req.pipe(proxyReq);
    });
    return;
  }

  const RENDERER_DIR = join(__dirname, "../renderer");
  expressApp.use(express.static(RENDERER_DIR, { index: false }));
  expressApp.get("/", (_req, res) => {
    res.sendFile("src/pages/web/index.html", { root: RENDERER_DIR });
  });
  expressApp.get("/xss", (_req, res) => {
    res.sendFile("src/pages/xss/index.html", { root: RENDERER_DIR });
  });
}
