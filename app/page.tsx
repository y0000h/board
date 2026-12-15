import Header from "@/components/Header";
import Guestbook from "@/components/Guestbook";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <Header />
      <Guestbook />
    </main>
  );
}
