import type { Post } from "@/lib/posts";
import { formatTime } from "@/lib/formatTime";
import { motion, useReducedMotion } from "motion/react";
import { springs } from "@/lib/motionTokens";
import Odometer from "./Odometer";
import styles from "./PostList.module.css";

// 목록 불러오기 상태
export type LoadState = "loading" | "ready" | "error";

type Props = {
  posts: Post[];
  loadState: LoadState;
  newestIsNew?: boolean; // true 면 맨 위 카드가 톡 떨어지며 나타난다
};

// 이름표 파스텔 다섯 가지 (DESIGN.md 1-1)
const TONES = ["yellow", "sky", "pink", "mint", "lilac"] as const;

// 이름 글자로 색을 고른다 → 같은 이름은 늘 같은 색 (무작위 아님)
function toneFor(name: string) {
  let sum = 0;
  for (const ch of name) sum += ch.codePointAt(0) ?? 0;
  return TONES[sum % TONES.length];
}

// 글 목록: 받은 순서 그대로 카드로 보여 준다 (최신순 정렬은 Supabase 가 한다)
export default function PostList({
  posts,
  loadState,
  newestIsNew = false,
}: Props) {
  const ready = loadState === "ready";
  const still = useReducedMotion() ?? false;

  return (
    <section
      className={styles.section}
      aria-labelledby="post-list-title"
      aria-busy={loadState === "loading"}
    >
      <h2 id="post-list-title" className={styles.heading}>
        남긴 한마디{" "}
        {ready && (
          <span className={styles.count}>
            <Odometer value={posts.length} />개
          </span>
        )}
      </h2>

      {loadState === "loading" && (
        <p className={styles.notice} role="status">
          글을 불러오는 중이에요…
        </p>
      )}

      {loadState === "error" && (
        <p className={styles.error} role="alert">
          글을 못 불러왔어요. 새로고침해 주세요.
        </p>
      )}

      {ready && posts.length === 0 && (
        <p className={styles.empty}>
          아직 아무도 안 남겼어요.
          <br />첫 번째 한마디를 남겨 볼까요? 🙌
        </p>
      )}

      {ready && posts.length > 0 && (
        <ul className={styles.list}>
          {posts.map((post, index) => {
            const isNew = newestIsNew && index === 0;
            return (
              // 스크롤해서 화면에 들어오면 아래에서 통 튀어 오른다 (방금 남긴 글은 위에서 떨어지므로 제외)
              <motion.li
                key={post.id}
                className={isNew ? `${styles.card} ${styles.new}` : styles.card}
                data-tone={toneFor(post.name)}
                initial={
                  still || isNew ? false : { opacity: 0, y: 48, scale: 0.94 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={springs.bouncy}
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
              </motion.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
