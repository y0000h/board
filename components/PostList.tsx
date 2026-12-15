import type { Post } from "@/lib/posts";
import { formatTime } from "@/lib/formatTime";
import styles from "./PostList.module.css";

// 글 목록: 받은 순서 그대로 카드로 보여 준다 (최신순 정렬은 부르는 쪽에서 한다)
export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <section className={styles.section} aria-labelledby="post-list-title">
      <h2 id="post-list-title" className={styles.heading}>
        남긴 한마디 <span className={styles.count}>{posts.length}개</span>
      </h2>

      <ul className={styles.list}>
        {posts.map((post) => (
          <li key={post.id} className={styles.card}>
            <div className={styles.meta}>
              <span className={styles.name}>
                <span className={styles.dot} aria-hidden="true" />
                {post.name}
              </span>
              <time className={styles.time} dateTime={post.created_at}>
                {formatTime(post.created_at)}
              </time>
            </div>
            <p className={styles.message}>{post.message}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
