import type { Express, Request, Response } from "express";
import { getRecentComments, insertComment, mapComment } from "../db";
import { broadcastWebSocketMessage } from "../ws";

const MAX_AUTHOR_LENGTH = 25;
const MAX_TEXT_LENGTH = 250;
const MAX_COLOR_LENGTH = 20;

const XSS_SQLI_PATTERN =
  /<[a-z]/i.source +
  "|on\\w+\\s*=" +
  "|javascript:" +
  "|'\\s*(or|and)\\s+" +
  "|--\\s*$" +
  "|;\\s*(drop|select|insert|update|delete|union)\\b";
const XSS_SQLI_RE = new RegExp(XSS_SQLI_PATTERN, "i");

function looksLikeAttack(str: string): boolean {
  return XSS_SQLI_RE.test(str);
}

export function registerCommentRoutes(app: Express): void {
  app.get("/api/comments", (_req, res) => {
    res.json(getRecentComments().map(mapComment));
  });

  app.post("/api/comments", (req: Request, res: Response) => {
    const { author, text } = req.body as Record<string, unknown>;

    if (typeof author !== "string" || author.trim() === "") {
      res.status(400).json({ error: "author is required" });
      return;
    }
    if (typeof text !== "string" || text.trim() === "") {
      res.status(400).json({ error: "text is required" });
      return;
    }
    if (looksLikeAttack(author) || looksLikeAttack(text)) {
      res.status(400).json({ error: "invalid input", xss: true });
      return;
    }

    const safeAuthor = author.trim().slice(0, MAX_AUTHOR_LENGTH);
    const safeText = text.trim().slice(0, MAX_TEXT_LENGTH);
    const body = req.body as Record<string, unknown>;
    const userColor =
      typeof body["color"] === "string"
        ? String(body["color"]).slice(0, MAX_COLOR_LENGTH)
        : undefined;
    const rawPin = body["pinPosition"];
    const pinPosition = rawPin === "top" || rawPin === "bottom" ? rawPin : null;
    const rawSize = body["size"];
    const size = rawSize === "small" || rawSize === "large" ? rawSize : "medium";

    const id = insertComment(safeText, safeAuthor, userColor, pinPosition ?? undefined, size);

    broadcastWebSocketMessage({
      type: "bullet",
      comment: {
        id,
        text: safeText,
        author: safeAuthor,
        color: userColor,
        pinPosition,
        size,
        createdAt: Date.now(),
      },
    });

    res.status(201).json({ ok: true });
  });
}
