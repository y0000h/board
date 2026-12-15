"use client";

import { useEffect, useState } from "react";
import type { Post } from "@/lib/posts";
import { createPost, fetchPosts } from "@/lib/postsApi";
import CursorRing from "./CursorRing";
import Hero from "./Hero";
import PostForm from "./PostForm";
import PostList, { type LoadState } from "./PostList";
import styles from "./Guestbook.module.css";

// 방명록 본체: 브라우저에서 Supabase 로 글을 읽고 쓴다
export default function Guestbook() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [reloadKey, setReloadKey] = useState(0); // 값이 바뀌면 목록을 다시 불러온다
  const [justPosted, setJustPosted] = useState(false); // 방금 내가 남겼는지 (새 카드 움직임용)
  const [pourKey, setPourKey] = useState(0); // 남길 때마다 1씩 → 첫 화면 붓기 다시 재생

  // GET: 최신순 목록 불러오기
  // 다시 불러오는 동안에는 지금 목록을 그대로 보여 준다 (깜빡임 방지)
  useEffect(() => {
    let ignore = false; // 화면이 사라진 뒤 도착한 응답은 버린다
    fetchPosts()
      .then((data) => {
        if (ignore) return;
        setPosts(data);
        setLoadState("ready");
      })
      .catch(() => {
        // 인터넷이 끊기거나 Supabase 가 답하지 않으면 화면이 깨지지 않게 안내만 한다
        if (!ignore) setLoadState("error");
      });
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // POST: 저장한 뒤 목록을 다시 불러온다 (SPEC.md §3)
  async function handlePost(name: string, message: string, clientKey: string) {
    await createPost(name, message, clientKey);
    setJustPosted(true);
    setPourKey((k) => k + 1);
    setReloadKey((k) => k + 1);
  }

  return (
    <>
      <CursorRing />
      <Hero count={loadState === "ready" ? posts.length : null} pourKey={pourKey} />
      <div className={styles.column}>
        <PostForm onPost={handlePost} />
        <PostList posts={posts} loadState={loadState} newestIsNew={justPosted} />
      </div>
    </>
  );
}
