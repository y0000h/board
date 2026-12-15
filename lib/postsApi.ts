import { supabase } from "./supabase";
import type { Post } from "./posts";

// SPEC.md §3 계약표 그대로

// GET — 모든 글을 최신순으로 가져온다
export async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("id, name, message, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// POST — 새 글 하나 저장 (id, created_at 은 보내지 않는다: 서버가 자동으로 넣음)
export async function createPost(name: string, message: string): Promise<void> {
  const { error } = await supabase.from("posts").insert({ name, message });

  if (error) throw error;
}
