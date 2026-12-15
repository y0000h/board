"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { springs } from "@/lib/motionTokens";
import styles from "./CursorRing.module.css";

// 누를 수 있는 것 위에서는 고리가 커진다
const INTERACTIVE = "a, button, input, textarea, [data-cursor]";

// 마우스를 용수철처럼 따라다니는 진한 동그라미 고리
// (휴대폰·"움직임 줄이기"에서는 CSS 가 숨긴다)
export default function CursorRing() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const size = useMotionValue(1);
  const shown = useMotionValue(0);
  const sx = useSpring(x, springs.cursor);
  const sy = useSpring(y, springs.cursor);
  const scale = useSpring(size, springs.cursor);
  const opacity = useSpring(shown, springs.cursor);

  useEffect(() => {
    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      shown.set(1);
      const target = e.target instanceof Element ? e.target : null;
      size.set(target?.closest(INTERACTIVE) ? 1.8 : 1);
    }
    function onDown() {
      size.set(0.7);
    }
    function onUp() {
      size.set(1);
    }
    function onLeave() {
      shown.set(0);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [x, y, size, shown]);

  return <motion.div className={styles.ring} style={{ x: sx, y: sy, scale, opacity }} aria-hidden="true" />;
}
