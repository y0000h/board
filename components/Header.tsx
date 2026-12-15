import styles from "./Header.module.css";

// 페이지 맨 위: 제목과 인사말
export default function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>AI 우리반 방명록 ✏️🥛</h1>
      <p className={styles.greeting}>우리 반 친구들에게 한마디 남겨 줘!</p>
    </header>
  );
}
