"use client";

import { useEffect, useState } from "react";
import type { Post } from "@/lib/posts";
import { fetchPosts } from "@/lib/postsApi";
import PostForm from "./PostForm";
import PostList from "./PostList";

// 방명록 본체: 브라우저에서 Supabase 로 글 목록을 불러와 보여 준다
export default function Guestbook() {
  const [posts, setPosts] = useState<Post[]>([]);

  // GET: 최신순 목록 불러오기
  useEffect(() => {
    let ignore = false; // 화면이 사라진 뒤 도착한 응답은 버린다
    fetchPosts().then((data) => {
      if (!ignore) setPosts(data);
    });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <PostForm />
      <PostList posts={posts} />
    </>
  );
}
