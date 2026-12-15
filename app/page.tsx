import Header from "@/components/Header";
import PostForm from "@/components/PostForm";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <Header />
      <PostForm />
    </main>
  );
}
