"use client";

import { useEffect, useRef } from "react";
import buttonStyles from "./PillButton.module.css";
import styles from "./AlertDialog.module.css";

type Props = {
  open: boolean;
  title: string;
  items: string[]; // 알려 줄 문제들 (한 줄씩)
  onClose: () => void;
};

// 화면 앞에 뜨는 알림창. 뒤 배경은 어둡게 깔린다.
// 브라우저의 <dialog> 를 써서 Esc 로 닫기, 키보드 초점 가두기가 저절로 된다.
export default function AlertDialog({ open, title, items, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      role="alertdialog"
      aria-labelledby="alert-title"
      aria-describedby="alert-items"
      onClose={onClose} // Esc 를 눌러 닫혀도 알려 준다
      onClick={(e) => {
        // 창 바깥(어두운 배경)을 누르면 닫는다
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.body}>
        <span className={styles.icon} aria-hidden="true">
          ✋
        </span>
        <h2 id="alert-title" className={styles.title}>
          {title}
        </h2>
        <ul id="alert-items" className={styles.items}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <button type="button" className={buttonStyles.button} onClick={onClose} autoFocus>
          알겠어요
        </button>
      </div>
    </dialog>
  );
}
