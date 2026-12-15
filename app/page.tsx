import Header from "@/components/Header";
import PostForm from "@/components/PostForm";
import PostList from "@/components/PostList";
import { FAKE_POSTS } from "@/lib/fakePosts";
import styles from "./page.module.css";

export default function Home() {
  // 최신 글이 맨 위 (created_at 내림차순, SPEC.md §3)
  const posts = [...FAKE_POSTS].sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <main className={styles.page}>
      <Header />
      <PostForm />
      <PostList posts={posts} />
    </main>
  );
}
