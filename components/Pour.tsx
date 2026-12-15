"use client";

import { motion } from "motion/react";
import { durations, springs } from "@/lib/motionTokens";
import styles from "./Hero.module.css";

// 물방울 왕관: 병 바닥(300, 205)에서 튀어 올라 멈출 자리와 크기
const DROPS = [
  { x: 150, y: 118, r: 9 },
  { x: 192, y: 78, r: 7 },
  { x: 232, y: 52, r: 11 },
  { x: 272, y: 30, r: 6 },
  { x: 334, y: 38, r: 8 },
  { x: 374, y: 58, r: 12 },
  { x: 414, y: 84, r: 7 },
  { x: 452, y: 120, r: 10 },
  { x: 112, y: 168, r: 6 },
  { x: 492, y: 160, r: 7 },
];

// 우유 소용돌이 띠 (병 양옆에서 휘감아 도는 흰 띠)
const SWIRLS = [
  "M 64 238 C 30 168 104 112 182 136 C 246 156 240 210 196 216 C 172 219 160 200 176 190",
  "M 536 238 C 570 168 496 112 418 136 C 354 156 360 210 404 216 C 428 219 440 200 424 190",
];

const PUDDLE_FRONT = "M 150 206 Q 300 252 450 206";

// 붓기 한 번: key 가 바뀌면(글을 남길 때마다) 처음부터 다시 재생된다.
// still=true 면 ("움직임 줄이기") 다 그려진 모습만 보여 준다.
export default function Pour({ still }: { still: boolean }) {
  const start = still ? false : undefined; // initial={false} → 처음부터 다 그려진 상태
  const after = durations.splashDelay;

  return (
    <>
      {/* 1) 물줄기: 위에서 아래로 쭉 */}
      <motion.div
        className={styles.stream}
        initial={start ?? { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: durations.pourStream, ease: "easeIn" }}
        aria-hidden="true"
      />

      {/* 2) 병 뒤: 우유 웅덩이 · 소용돌이 · 물방울 왕관 */}
      <svg className={styles.splashBack} viewBox="0 0 600 260" aria-hidden="true" overflow="visible">
        <motion.ellipse
          cx="300"
          cy="206"
          fill="#fff"
          initial={start ?? { rx: 0, ry: 0 }}
          animate={{ rx: 200, ry: 34 }}
          transition={{ ...springs.bouncy, delay: after - 0.1 }}
        />
        {SWIRLS.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            fill="none"
            stroke="#fff"
            strokeWidth="24"
            strokeLinecap="round"
            initial={start ?? { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: durations.swirl, delay: after + i * 0.08, ease: "easeOut" }}
          />
        ))}
        {DROPS.map((d, i) => (
          <motion.circle
            key={i}
            fill="#fff"
            initial={start ?? { cx: 300, cy: 205, r: 0 }}
            animate={{ cx: d.x, cy: d.y, r: d.r }}
            transition={{ ...springs.bouncy, delay: after + i * 0.025 }}
          />
        ))}
      </svg>

      {/* 3) 병 앞: 병이 우유 속에 잠긴 것처럼 보이게 하는 앞쪽 물결 */}
      <svg className={styles.splashFront} viewBox="0 0 600 260" aria-hidden="true" overflow="visible">
        <motion.path
          d={PUDDLE_FRONT}
          fill="none"
          stroke="#fff"
          strokeWidth="16"
          strokeLinecap="round"
          initial={start ?? { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: durations.swirl * 0.6, delay: after, ease: "easeOut" }}
        />
      </svg>
    </>
  );
}
