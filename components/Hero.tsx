"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { motion, useAnimate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { amounts, dragRelease, durations, springs } from "@/lib/motionTokens";
import JellyTitle from "./JellyTitle";
import MilkBottle from "./MilkBottle";
import Odometer from "./Odometer";
import Pour from "./Pour";
import styles from "./Hero.module.css";

type Props = {
  count: number | null; // 남긴 한마디 개수 (아직 못 불러왔으면 null)
  pourKey: number; // 글을 남길 때마다 1씩 커짐 → 붓기를 다시 재생
};

// 마우스처럼 정밀하게 가리키는 기기인지 (휴대폰 손가락은 아님)
// 휴대폰에서 끌기를 켜 두면 병·이름표 위에서 화면이 안 넘어가서, 마우스일 때만 끌기를 켠다
const FINE_POINTER = "(pointer: fine)";
function subscribePointer(onChange: () => void) {
  const mq = window.matchMedia(FINE_POINTER);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function useFinePointer() {
  return useSyncExternalStore(
    subscribePointer,
    () => window.matchMedia(FINE_POINTER).matches,
    () => false, // 서버에서 그릴 때는 끌기 끔
  );
}

// 글쓰기 상자로 스르르 내려가서 이름 칸에 커서를 둔다
function goWrite() {
  const name = document.getElementById("post-name");
  name?.scrollIntoView({ behavior: "smooth", block: "center" });
  name?.focus({ preventScroll: true });
}

// 첫 화면: 우유병 · 물줄기 · 우유 글자 · 큰 숫자 (DESIGN.md 6장)
export default function Hero({ count, pourKey }: Props) {
  const still = useReducedMotion() ?? false;
  const canDrag = useFinePointer() && !still;
  const stageRef = useRef<HTMLDivElement>(null);
  const [squashRef, animate] = useAnimate<HTMLDivElement>();

  // 병 기울기: 마우스가 병 오른쪽이면 오른쪽으로, 왼쪽이면 왼쪽으로 (용수철)
  const tiltGoal = useMotionValue(0);
  const tilt = useSpring(tiltGoal, springs.tilt);

  useEffect(() => {
    if (still) return;
    function onMove(e: PointerEvent) {
      const box = stageRef.current?.getBoundingClientRect();
      if (!box) return;
      const dx = e.clientX - (box.left + box.width / 2);
      const t = Math.max(-1, Math.min(1, dx / amounts.tiltReach));
      tiltGoal.set(t * amounts.tiltMax);
    }
    function onLeave() {
      tiltGoal.set(0);
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [still, tiltGoal]);

  // 붓기 때 병: 물줄기가 닿으면 꾹 눌렸다가 젤리처럼 출렁
  useEffect(() => {
    if (still || !squashRef.current) return;
    const controls = animate(
      squashRef.current,
      { scaleY: [1, 0.84, 1.08, 0.97, 1.01, 1], scaleX: [1, 1.12, 0.95, 1.02, 1, 1] },
      { duration: durations.squash, delay: durations.pourStream, ease: "easeOut" },
    );
    return () => controls.stop();
  }, [pourKey, still, animate, squashRef]);

  const bumpDelay = (durations.pourStream + 0.1) * 1000;

  return (
    <section className={styles.hero} aria-label="방명록 소개">
      {/* 왼쪽 위: 짧은 제목 + 설명 */}
      <div className={styles.intro}>
        <p className={styles.headline}>
          한마디
          <br />
          따라 줄래?
        </p>
        <p className={styles.lead}>
          갓 짠 우유처럼 따끈한 한마디를 남겨 줘.
          <br />
          우리 반 친구들이 모두 볼 수 있어.
        </p>
      </div>

      {/* 오른쪽 위: 오늘의 규칙 */}
      <div className={styles.rules}>
        <p className={styles.rulesTitle}>오늘의 규칙</p>
        <ul className={styles.ruleList}>
          <li>이름 20자</li>
          <li className={styles.ruleOn}>한마디 200자</li>
          <li>누구나 환영</li>
        </ul>
      </div>

      {/* 가운데 장면: 물줄기 · 우유 글자 · 병 · 물방울 · 숫자 */}
      <div className={styles.scene}>
        <Pour key={pourKey} still={still} />

        <JellyTitle
          words={["우리반", "방명록"]}
          label="AI 우리반 방명록"
          bumpKey={pourKey + 1}
          bumpDelay={bumpDelay}
          className={styles.letters}
          wordClassName={styles.letterWord}
        />

        <motion.div
          ref={stageRef}
          className={styles.stage}
          style={{ rotate: tilt }}
          drag={canDrag}
          dragSnapToOrigin
          dragElastic={amounts.dragElastic}
          dragTransition={dragRelease}
          whileTap={still ? undefined : { scale: 0.96 }}
          whileDrag={{ scale: 1.04 }}
          data-cursor
          title="병을 잡아 흔들어 봐!"
        >
          <div ref={squashRef} className={styles.squash}>
            <MilkBottle count={count} />
          </div>
        </motion.div>

        {/* 떠다니는 이름표: 끌면 따라오고, 놓으면 통 돌아감 */}
        <motion.p
          className={`${styles.tag} ${styles.tagOne}`}
          drag={canDrag}
          dragSnapToOrigin
          dragElastic={amounts.dragElastic}
          dragTransition={dragRelease}
          whileDrag={{ scale: 1.08 }}
          data-cursor
        >
          <span className={styles.tagIcon} aria-hidden="true">
            ✏️
          </span>
          오늘도 한마디
        </motion.p>
        <motion.p
          className={`${styles.tag} ${styles.tagTwo}`}
          drag={canDrag}
          dragSnapToOrigin
          dragElastic={amounts.dragElastic}
          dragTransition={dragRelease}
          whileDrag={{ scale: 1.08 }}
          data-cursor
        >
          <span className={styles.tagIcon} aria-hidden="true">
            🥛
          </span>
          우유처럼 부드럽게
        </motion.p>

        {/* 병 아래 큰 숫자 */}
        <div className={styles.total}>
          <p className={styles.totalNumber}>
            {count === null ? "…" : <Odometer value={count} />}
            <span className={styles.totalUnit}>개</span>
          </p>
          <p className={styles.totalCaption}>우리 반이 남긴 한마디</p>
        </div>
      </div>

      {/* 왼쪽 아래: 글쓰기로 가기 */}
      <div className={styles.actions}>
        <button type="button" className={styles.ctaMilk} onClick={goWrite}>
          한마디 쓰러 가기 ↓
        </button>
        <a className={styles.ctaLink} href="#post-list-title">
          남긴 한마디 보러 가기 →
        </a>
      </div>
    </section>
  );
}
