import styles from "./Header.module.css";

// 페이지 맨 위: 제목과 인사말
export default function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>
        <span className={styles.highlight}>AI 우리반 방명록</span>{" "}
        <span className={styles.emoji} aria-hidden="true">
          ✏️
          <span className={styles.float}>🥛</span>
        </span>
      </h1>
      <p className={styles.greeting}>우리 반 친구들에게 한마디 남겨 줘!</p>
    </header>
  );
}
