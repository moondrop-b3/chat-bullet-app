import { ref } from "vue";
import { useLocalStorage } from "@renderer/composables/useLocalStorage";
import { postComment } from "@renderer/api/client";
import type { PostCommentParams } from "@renderer/api/client";

export function useCommentForm() {
  const author = useLocalStorage("chatbullet_author");
  const hasSendError = ref(false);

  async function sendComment(params: Omit<PostCommentParams, "author">): Promise<boolean> {
    const authorValue = (author.value ?? "").trim();
    if (!authorValue) {
      return false;
    }
    try {
      await postComment({ ...params, author: authorValue });
      hasSendError.value = false;
      return true;
    } catch (err) {
      console.error("Comment send failed:", err);
      hasSendError.value = true;
      return false;
    }
  }

  return { author, hasSendError, sendComment };
}
