"use client";

import { useState, type FormEvent } from "react";
import { MESSAGE_MAX, NAME_MAX } from "@/lib/posts";
import styles from "./PostForm.module.css";

type Props = {
  // 저장을 맡는 함수. 실패하면 오류를 던진다.
  onPost: (name: string, message: string) => Promise<void>;
};

// 이름과 한마디를 쓰는 상자
export default function PostForm({ onPost }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      // 앞뒤 공백을 빼고 보낸다
      await onPost(name.trim(), message.trim());
      // 성공하면 입력 칸을 비운다
      setName("");
      setMessage("");
    } catch {
      // 실패하면 입력한 글을 그대로 둔다 (안내 문구는 묶음 3에서)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor="post-name" className={styles.label}>
            이름
          </label>
          <span className={styles.counter}>{NAME_MAX - name.length}자 남음</span>
        </div>
        <input
          id="post-name"
          className={styles.input}
          type="text"
          maxLength={NAME_MAX}
          placeholder="예: 민지"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor="post-message" className={styles.label}>
            한마디
          </label>
          <span className={styles.counter}>{MESSAGE_MAX - message.length}자 남음</span>
        </div>
        <textarea
          id="post-message"
          className={`${styles.input} ${styles.textarea}`}
          maxLength={MESSAGE_MAX}
          rows={3}
          placeholder="친구들에게 하고 싶은 말을 적어 줘"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.button}>
          남기기
        </button>
      </div>
    </form>
  );
}
