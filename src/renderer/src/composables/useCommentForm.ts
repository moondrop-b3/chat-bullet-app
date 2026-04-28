import { useLocalStorage } from "@renderer/composables/useLocalStorage";
import { postComment, XSS_ERROR } from "@renderer/api/client";
import type { PostCommentParams } from "@renderer/api/client";

export function useCommentForm() {
  const author = useLocalStorage("chatbullet_author");

  async function sendComment(params: Omit<PostCommentParams, "author">): Promise<void> {
    const authorValue = (author.value ?? "").trim();
    if (!authorValue) {
      return;
    }
    try {
      await postComment({ ...params, author: authorValue });
    } catch (err) {
      if (err instanceof Error && err.message === XSS_ERROR) {
        window.location.href = "/xss";
        return;
      }
      console.error("Comment send failed:", err);
    }
  }

  return { author, sendComment };
}
