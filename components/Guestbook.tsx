"use client";

import { useEffect, useState } from "react";
import type { Post } from "@/lib/posts";
import { createPost, fetchPosts } from "@/lib/postsApi";
import PostForm from "./PostForm";
import PostList from "./PostList";

// 방명록 본체: 브라우저에서 Supabase 로 글을 읽고 쓴다
export default function Guestbook() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [reloadKey, setReloadKey] = useState(0); // 값이 바뀌면 목록을 다시 불러온다
  const [justPosted, setJustPosted] = useState(false); // 방금 내가 남겼는지 (새 카드 움직임용)

  // GET: 최신순 목록 불러오기
  useEffect(() => {
    let ignore = false; // 화면이 사라진 뒤 도착한 응답은 버린다
    fetchPosts().then((data) => {
      if (!ignore) setPosts(data);
    });
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // POST: 저장한 뒤 목록을 다시 불러온다 (SPEC.md §3)
  async function handlePost(name: string, message: string) {
    await createPost(name, message);
    setJustPosted(true);
    setReloadKey((k) => k + 1);
  }

  return (
    <>
      <PostForm onPost={handlePost} />
      <PostList posts={posts} newestIsNew={justPosted} />
    </>
  );
}
