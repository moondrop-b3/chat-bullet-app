import { API_BASE } from "@renderer/pages/web/config";
import type { Comment, CommentSize, PinPosition } from "@renderer/types";

export async function getComments(): Promise<Comment[]> {
  const res = await fetch(`${API_BASE}/api/comments`);
  if (!res.ok) {
    throw new Error(`Failed to load comments: ${res.status}`);
  }
  // 外部 API レスポンスの型は静的に保証できないため as を許容
  return (await res.json()) as Comment[];
}

export type PostCommentParams = {
  author: string;
  text: string;
  color: string;
  size: CommentSize;
  pinPosition: PinPosition;
};

export async function postComment(params: PostCommentParams): Promise<void> {
  const res = await fetch(`${API_BASE}/api/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(`Failed to post comment: ${res.status}`);
  }
}
