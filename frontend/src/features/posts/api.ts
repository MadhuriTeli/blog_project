import { api } from "../../services/api";
import type { Page, Post, User } from "../../types";

export const listPosts = (skip = 0, limit = 10) =>
  api<Page<Post>>(`/posts?skip=${skip}&limit=${limit}`);

export const createPost = (title: string, content: string) =>
  api<Post>("/posts", { method: "POST", body: JSON.stringify({ title, content }) });

export const getPost = (postId: string | number) => api<Post>(`/posts/${postId}`);

export const updatePost = (postId: number, title: string, content: string) =>
  api<Post>(`/posts/${postId}`, { method: "PUT", body: JSON.stringify({ title, content }) });

export const deletePost = (postId: number) =>
  api<void>(`/posts/${postId}`, { method: "DELETE" });

export async function getAuthorProfile(userId: string) {
  const [user, posts] = await Promise.all([
    api<User>(`/users/${userId}`),
    api<Page<Post>>(`/users/${userId}/posts?limit=50`),
  ]);
  return { user, posts };
}
