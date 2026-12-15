"use client";

import { useRef, useState, type FormEvent } from "react";
import { MESSAGE_MAX, NAME_MAX, validateMessage, validateName } from "@/lib/posts";
import AlertDialog from "./AlertDialog";
import buttonStyles from "./PillButton.module.css";
import styles from "./PostForm.module.css";

type Props = {
  // 저장을 맡는 함수. 실패하면 오류를 던진다.
  onPost: (name: string, message: string) => Promise<void>;
};

// 남은 글자 수 문구: 넘으면 "○자 넘었어요"
function counterText(length: number, max: number) {
  const left = max - length;
  return left >= 0 ? `${left}자 남음` : `${-left}자 넘었어요`;
}

// 이름과 한마디를 쓰는 상자
export default function PostForm({ onPost }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  // 알림창에 보여 줄 문제들 (비어 있으면 알림창 닫힘)
  const [alertItems, setAlertItems] = useState<string[]>([]);
  // [남기기]를 눌러 문제를 한 번 본 뒤에는 문제 있는 칸에 빨간 테두리
  const [showInvalid, setShowInvalid] = useState(false);
  // 마지막으로 보낸 결과: 아직 안 보냄 / 성공 / 실패
  const [result, setResult] = useState<"none" | "sent" | "failed">("none");
  // 보내는 중인지: 화면 표시용(state) + 빠른 두 번째 클릭을 바로 막는 용(ref)
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const nameError = validateName(name);
  const messageError = validateMessage(message);
  const nameInvalid = showInvalid && nameError !== null;
  const messageInvalid = showInvalid && messageError !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return; // 이미 보내는 중이면 무시

    // 빈 글·긴 글이면 저장하지 않고 알림창을 띄운다
    const problems = [nameError, messageError].filter((p): p is string => p !== null);
    if (problems.length > 0) {
      setAlertItems(problems);
      setShowInvalid(true);
      return;
    }

    sendingRef.current = true;
    setSending(true);
    try {
      // 앞뒤 공백을 빼고 보낸다
      await onPost(name.trim(), message.trim());
      // 성공하면 입력 칸을 비운다
      setName("");
      setMessage("");
      setShowInvalid(false);
      setResult("sent");
    } catch {
      // 실패하면 입력한 글을 그대로 두고 안내만 한다
      setResult("failed");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  // 알림창을 닫으면 문제 있는 첫 칸으로 커서를 옮긴다
  function closeAlert() {
    setAlertItems([]);
    if (nameError) nameRef.current?.focus();
    else if (messageError) messageRef.current?.focus();
  }

  // 버튼 옆 문구: 실패 안내 / 성공 안내
  let statusText = "";
  let statusClass = styles.hint;
  if (result === "failed") {
    statusText = "앗, 저장이 안 됐어요. 다시 눌러 주세요.";
    statusClass = `${styles.hint} ${styles.failed}`;
  } else if (result === "sent") {
    statusText = "남겼어요! 목록 맨 위를 봐 줘";
    statusClass = `${styles.hint} ${styles.sent}`;
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor="post-name" className={styles.label}>
            이름
          </label>
          <span className={name.length > NAME_MAX ? `${styles.counter} ${styles.over}` : styles.counter}>
            {counterText(name.length, NAME_MAX)}
          </span>
        </div>
        <input
          id="post-name"
          ref={nameRef}
          className={nameInvalid ? `${styles.input} ${styles.invalid}` : styles.input}
          type="text"
          placeholder="예: 민지"
          value={name}
          readOnly={sending}
          onChange={(e) => {
            setName(e.target.value);
            setResult("none");
          }}
          aria-invalid={nameInvalid}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor="post-message" className={styles.label}>
            한마디
          </label>
          <span
            className={message.length > MESSAGE_MAX ? `${styles.counter} ${styles.over}` : styles.counter}
          >
            {counterText(message.length, MESSAGE_MAX)}
          </span>
        </div>
        <textarea
          id="post-message"
          ref={messageRef}
          className={
            messageInvalid
              ? `${styles.input} ${styles.textarea} ${styles.invalid}`
              : `${styles.input} ${styles.textarea}`
          }
          rows={3}
          placeholder="친구들에게 하고 싶은 말을 적어 줘"
          value={message}
          readOnly={sending}
          onChange={(e) => {
            setMessage(e.target.value);
            setResult("none");
          }}
          aria-invalid={messageInvalid}
        />
      </div>

      <div className={styles.actions}>
        <p className={statusClass} aria-live="polite">
          {statusText}
        </p>
        <button type="submit" className={buttonStyles.button} disabled={sending}>
          {sending ? "보내는 중…" : "남기기"}
        </button>
      </div>

      <AlertDialog
        open={alertItems.length > 0}
        title="앗, 잠깐만요!"
        items={alertItems}
        onClose={closeAlert}
      />
    </form>
  );
}
