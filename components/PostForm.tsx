"use client";

import { useRef, useState, type FormEvent } from "react";
import { MESSAGE_MAX, NAME_MAX, validateMessage, validateName } from "@/lib/posts";
import styles from "./PostForm.module.css";

type Props = {
  // 저장을 맡는 함수. 실패하면 오류를 던진다.
  onPost: (name: string, message: string) => Promise<void>;
};

// 이름과 한마디를 쓰는 상자
export default function PostForm({ onPost }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  // 칸을 한 번이라도 건드렸는지 (건드린 뒤에만 이유를 보여 준다)
  const [touchedName, setTouchedName] = useState(false);
  const [touchedMessage, setTouchedMessage] = useState(false);
  // 마지막으로 보낸 결과: 아직 안 보냄 / 성공 / 실패
  const [result, setResult] = useState<"none" | "sent" | "failed">("none");
  // 보내는 중인지: 화면 표시용(state) + 빠른 두 번째 클릭을 바로 막는 용(ref)
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);

  const nameError = validateName(name);
  const messageError = validateMessage(message);
  const canSubmit = !nameError && !messageError && !sending;

  const showNameError = touchedName && nameError !== null;
  const showMessageError = touchedMessage && messageError !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || sendingRef.current) return; // 이미 보내는 중이면 무시
    sendingRef.current = true;
    setSending(true);
    try {
      // 앞뒤 공백을 빼고 보낸다
      await onPost(name.trim(), message.trim());
      // 성공하면 입력 칸을 비운다
      setName("");
      setMessage("");
      setTouchedName(false);
      setTouchedMessage(false);
      setResult("sent");
    } catch {
      // 실패하면 입력한 글을 그대로 두고 안내만 한다
      setResult("failed");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  // 버튼 옆 문구: 실패 안내 > 성공 안내 > 버튼이 안 눌리는 이유
  let statusText = "";
  let statusClass = styles.hint;
  if (result === "failed") {
    statusText = "앗, 저장이 안 됐어요. 다시 눌러 주세요.";
    statusClass = `${styles.hint} ${styles.failed}`;
  } else if (result === "sent") {
    statusText = "남겼어요! 목록 맨 위를 봐 줘";
    statusClass = `${styles.hint} ${styles.sent}`;
  } else if (!sending && !canSubmit) {
    statusText = "이름과 한마디를 모두 써야 버튼이 눌려요";
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor="post-name" className={styles.label}>
            이름
          </label>
          <span className={styles.counter}>{NAME_MAX - name.length}자 남음</span>
        </div>
        <input
          id="post-name"
          className={showNameError ? `${styles.input} ${styles.invalid}` : styles.input}
          type="text"
          maxLength={NAME_MAX}
          placeholder="예: 민지"
          value={name}
          readOnly={sending}
          onChange={(e) => {
            setName(e.target.value);
            setTouchedName(true);
            setResult("none");
          }}
          onBlur={() => setTouchedName(true)}
          aria-invalid={showNameError}
          aria-describedby={showNameError ? "post-name-error" : undefined}
        />
        {showNameError && (
          <p id="post-name-error" className={styles.errorText}>
            {nameError}
          </p>
        )}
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
          className={
            showMessageError
              ? `${styles.input} ${styles.textarea} ${styles.invalid}`
              : `${styles.input} ${styles.textarea}`
          }
          maxLength={MESSAGE_MAX}
          rows={3}
          placeholder="친구들에게 하고 싶은 말을 적어 줘"
          value={message}
          readOnly={sending}
          onChange={(e) => {
            setMessage(e.target.value);
            setTouchedMessage(true);
            setResult("none");
          }}
          onBlur={() => setTouchedMessage(true)}
          aria-invalid={showMessageError}
          aria-describedby={showMessageError ? "post-message-error" : undefined}
        />
        {showMessageError && (
          <p id="post-message-error" className={styles.errorText}>
            {messageError}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <p className={statusClass} aria-live="polite">
          {statusText}
        </p>
        <button type="submit" className={styles.button} disabled={!canSubmit}>
          {sending ? "보내는 중…" : "남기기"}
        </button>
      </div>
    </form>
  );
}
