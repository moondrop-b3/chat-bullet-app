import type { Ref } from "vue";
import type { Comment, AppConfig } from "@renderer/types";

const LANE_COUNT = 12;
const LANE_INTERVAL_MS = 800;
const PIN_DURATION_MS = 3000;
const TEXT_SHADOW = "1px 1px 3px rgba(0,0,0,0.8), -1px -1px 3px rgba(0,0,0,0.8)";
const SIZE_RATIOS: Record<string, number> = { small: 0.7, medium: 1.0, large: 1.5 };

export function useBullets(
  overlayEl: Ref<HTMLElement | null>,
  pinnedTopEl: Ref<HTMLElement | null>,
  pinnedBottomEl: Ref<HTMLElement | null>,
  getConfig: () => AppConfig,
) {
  const laneLastUsed = Array.from({ length: LANE_COUNT }, () => 0);
  const pinTimers = new Map<number, ReturnType<typeof setTimeout>>();

  function pickLane(): number {
    const now = Date.now();
    const available: number[] = [];
    for (let i = 0; i < LANE_COUNT; i++) {
      if (now - laneLastUsed[i] >= LANE_INTERVAL_MS) {
        available.push(i);
      }
    }
    const pool =
      available.length > 0
        ? available
        : (() => {
            const minTime = Math.min(...laneLastUsed);
            return laneLastUsed
              .map((t, i) => ({ t, i }))
              .filter(({ t }) => t === minTime)
              .map(({ i }) => i);
          })();
    const lane = pool[Math.floor(Math.random() * pool.length)];
    laneLastUsed[lane] = Date.now();
    return lane;
  }

  function addFlow(text: string, color: string, fontSize: number, durationSec: number): void {
    const el = overlayEl.value;
    if (!el) {
      return;
    }
    const div = document.createElement("div");
    div.textContent = text;
    const lane = pickLane();
    Object.assign(div.style, {
      position: "absolute",
      left: "100vw",
      top: `${(lane / LANE_COUNT) * 100}%`,
      whiteSpace: "nowrap",
      fontWeight: "bold",
      userSelect: "none",
      pointerEvents: "none",
      fontSize: `${fontSize}px`,
      color,
      textShadow: TEXT_SHADOW,
      animation: `cb-scroll-left ${durationSec}s linear forwards`,
    });
    el.appendChild(div);
    div.addEventListener(
      "animationend",
      () => {
        div.remove();
      },
      { once: true },
    );
  }

  function addPinned(
    id: number,
    text: string,
    color: string,
    fontSize: number,
    position: "top" | "bottom",
  ): void {
    const container = position === "top" ? pinnedTopEl.value : pinnedBottomEl.value;
    if (!container) {
      return;
    }
    const div = document.createElement("div");
    div.textContent = text;
    Object.assign(div.style, {
      fontWeight: "bold",
      userSelect: "none",
      pointerEvents: "none",
      fontSize: `${fontSize}px`,
      color,
      textShadow: TEXT_SHADOW,
    });
    container.appendChild(div);
    const timer = setTimeout(() => {
      div.remove();
      pinTimers.delete(id);
    }, PIN_DURATION_MS);
    pinTimers.set(id, timer);
  }

  function addComment(comment: Comment): void {
    const cfg = getConfig();
    const color = cfg.forceColor ? cfg.forcedColor : (comment.color ?? "#ffffff");
    const ratio = SIZE_RATIOS[comment.size ?? "medium"] ?? 1.0;
    const fontSize = Math.round(cfg.fontSize * ratio);
    if (comment.pinPosition === "top" || comment.pinPosition === "bottom") {
      addPinned(comment.id, comment.text, color, fontSize, comment.pinPosition);
    } else {
      addFlow(comment.text, color, fontSize, cfg.durationSec);
    }
  }

  function destroy(): void {
    pinTimers.forEach(clearTimeout);
    pinTimers.clear();
  }

  return { addComment, destroy };
}
