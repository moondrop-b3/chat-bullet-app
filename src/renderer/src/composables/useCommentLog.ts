import { ref, nextTick } from "vue";
import type { Ref } from "vue";
import type { Comment } from "@renderer/types";

export function useCommentLog(logAreaEl: Ref<HTMLElement | null>) {
  const comments = ref<Comment[]>([]);
  const newCount = ref(0);

  function formatTime(ts: number) {
    const date = new Date(ts);
    return (
      String(date.getHours()).padStart(2, "0") + ":" + String(date.getMinutes()).padStart(2, "0")
    );
  }

  const BOTTOM_THRESHOLD_PX = 4;

  function isAtBottom() {
    const el = logAreaEl.value;
    if (!el) {
      return true;
    }
    return el.scrollHeight - el.clientHeight - el.scrollTop <= BOTTOM_THRESHOLD_PX;
  }

  function scrollToBottom() {
    const el = logAreaEl.value;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
    newCount.value = 0;
  }

  function onScroll() {
    if (isAtBottom()) {
      newCount.value = 0;
    }
  }

  function appendComment(comment: Comment) {
    const atBottom = isAtBottom();
    comments.value.push(comment);
    if (atBottom) {
      nextTick(scrollToBottom);
    } else {
      newCount.value++;
    }
  }

  return { comments, newCount, formatTime, scrollToBottom, onScroll, appendComment };
}
