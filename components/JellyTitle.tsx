"use client";

import { useEffect, useRef } from "react";
import styles from "./JellyTitle.module.css";

// 마우스가 이만큼(px) 안으로 들어오면 글자가 반응한다
const REACH = 260;
// 용수철 세기와 멈추는 힘 (멈추는 힘이 약할수록 더 오래 출렁인다)
const STIFFNESS = 0.14;
const DAMPING = 0.82;
// 붓기 때 글자마다 통 튀는 세기와 차례 간격(ms)
const BUMP = 0.32;
const BUMP_GAP = 55;

type Spring = { sx: number; sy: number; tx: number; ty: number };
const KEYS = ["sx", "sy", "tx", "ty"] as const;
const rest = (): Spring => ({ sx: 1, sy: 1, tx: 0, ty: 0 });
const still = (): Spring => ({ sx: 0, sy: 0, tx: 0, ty: 0 });

type Props = {
  words: string[]; // 화면에 나눠 놓을 낱말들 (예: 병 왼쪽 "우리반", 오른쪽 "방명록")
  label: string; // 화면 읽기 프로그램이 읽을 제목 전체
  bumpKey?: number; // 이 값이 바뀌면 글자들이 왼쪽부터 차례로 통 튄다
  bumpDelay?: number; // 통 튀기 전에 기다릴 시간(ms)
  className?: string;
  wordClassName?: string;
};

// 우유 글자 제목: 마우스(손가락)가 다가오면 글자가 젤리처럼 눌리고 끌려가며 출렁인다
export default function JellyTitle({
  words,
  label,
  bumpKey = 0,
  bumpDelay = 0,
  className,
  wordClassName,
}: Props) {
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const wakeRef = useRef<() => void>(() => {});
  const speedRef = useRef<Spring[]>([]);

  useEffect(() => {
    // "움직임 줄이기"를 켠 사람에게는 가만히 둔다
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = lettersRef.current.filter((el): el is HTMLSpanElement => el !== null);
    const now = letters.map(rest);
    const speed = letters.map(still);
    speedRef.current = speed;
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    function step() {
      let moving = false;

      letters.forEach((el, i) => {
        // 1) 이 글자가 가고 싶은 모양 (목표)
        const goal = rest();
        if (pointer) {
          const box = el.getBoundingClientRect();
          const dx = pointer.x - (box.left + box.width / 2);
          const dy = pointer.y - (box.top + box.height / 2);
          const pull = Math.max(0, 1 - Math.hypot(dx, dy) / REACH) ** 1.3; // 가까울수록 1
          goal.sx = 1 + 0.3 * pull; // 옆으로 퍼지고
          goal.sy = 1 - 0.22 * pull; // 아래로 눌리고
          goal.tx = dx * 0.22 * pull; // 마우스 쪽으로 끌려간다
          goal.ty = dy * 0.18 * pull;
        }

        // 2) 용수철: 목표로 당겨지다 지나치고, 다시 돌아오며 출렁인다
        for (const k of KEYS) {
          speed[i][k] = (speed[i][k] + (goal[k] - now[i][k]) * STIFFNESS) * DAMPING;
          now[i][k] += speed[i][k];
          if (Math.abs(speed[i][k]) > 0.0005 || Math.abs(goal[k] - now[i][k]) > 0.0005) {
            moving = true;
          }
        }

        const s = now[i];
        el.style.transform = `translate(${s.tx}px, ${s.ty}px) scale(${s.sx}, ${s.sy})`;
      });

      // 다 멈추면 쉬고(배터리 아끼기), 마우스가 다시 움직이면 깨어난다
      frame = moving ? requestAnimationFrame(step) : 0;
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(step);
    }
    wakeRef.current = wake;

    function onMove(e: PointerEvent) {
      pointer = { x: e.clientX, y: e.clientY };
      wake();
    }

    function onLeave() {
      pointer = null;
      wake();
    }

    // 손가락은 떼면 사라진 것으로 본다 (마우스는 그대로 있으니 두기)
    function onUp(e: PointerEvent) {
      if (e.pointerType !== "mouse") onLeave();
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      wakeRef.current = () => {};
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // 붓기: 왼쪽 글자부터 차례로 위로 늘어났다 눌리며 통 튄다
  useEffect(() => {
    if (!bumpKey) return;
    const timers = speedRef.current.map((s, i) =>
      setTimeout(() => {
        s.sy += BUMP;
        s.sx -= BUMP * 0.6;
        s.ty -= 14;
        wakeRef.current();
      }, bumpDelay + i * BUMP_GAP),
    );
    return () => timers.forEach(clearTimeout);
  }, [bumpKey, bumpDelay]);

  let n = 0; // 글자 번호 (낱말이 여러 개여도 이어서 센다)
  return (
    <h1 className={className ?? styles.title} aria-label={label}>
      {words.map((word, w) => (
        <span key={w} className={`${styles.word} ${wordClassName ?? ""}`} aria-hidden="true">
          {Array.from(word).map((ch, i) => {
            if (ch === " ") return <span key={i} className={styles.space} />;
            const index = n++;
            return (
              <span
                key={i}
                ref={(el) => {
                  lettersRef.current[index] = el;
                }}
                className={styles.letter}
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
