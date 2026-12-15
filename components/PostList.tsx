import type { Post } from "@/lib/posts";
import { formatTime } from "@/lib/formatTime";
import styles from "./PostList.module.css";

type Props = {
  posts: Post[];
  newestIsNew?: boolean; // true 면 맨 위 카드가 톡 떨어지며 나타난다
};

// 글 목록: 받은 순서 그대로 카드로 보여 준다 (최신순 정렬은 Supabase 가 한다)
export default function PostList({ posts, newestIsNew = false }: Props) {
  return (
    <section className={styles.section} aria-labelledby="post-list-title">
      <h2 id="post-list-title" className={styles.heading}>
        남긴 한마디 <span className={styles.count}>{posts.length}개</span>
      </h2>

      <ul className={styles.list}>
        {posts.map((post, index) => (
          <li
            key={post.id}
            className={newestIsNew && index === 0 ? `${styles.card} ${styles.new}` : styles.card}
          >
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
