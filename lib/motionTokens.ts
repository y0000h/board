// 움직임 값 모음 — DESIGN.md 5장. 화면 코드에서는 숫자를 직접 쓰지 말고 여기 값을 쓴다.

// 용수철: stiffness(세기)가 크면 빨리, damping(멈추는 힘)이 작으면 더 출렁인다
export const springs = {
  jelly: { type: "spring", stiffness: 420, damping: 9, mass: 0.8 }, // 아주 말랑, 여러 번 출렁
  bouncy: { type: "spring", stiffness: 300, damping: 14 }, // 통 튀고 금방 멈춤
  gentle: { type: "spring", stiffness: 120, damping: 18 }, // 천천히 따라옴
  cursor: { stiffness: 500, damping: 35, mass: 0.5 }, // 마우스 고리 (useSpring 용)
  tilt: { stiffness: 150, damping: 12 }, // 병 기울기 (useSpring 용)
} as const;

// 끌었다 놓을 때: 제자리로 돌아가는 용수철
export const dragRelease = { bounceStiffness: 400, bounceDamping: 10 } as const;

// 시간(초)
export const durations = {
  pourStream: 0.6, // 물줄기가 위에서 바닥까지 그려지는 시간
  splashDelay: 0.5, // 물줄기가 닿은 뒤 물방울이 튀기까지
  swirl: 0.9, // 소용돌이 띠 그리기
  squash: 0.8, // 병이 눌렸다 돌아오기
} as const;

// 거리·각도
export const amounts = {
  tiltMax: 9, // 병이 기울 수 있는 최대 각도(도)
  tiltReach: 600, // 이 거리(px)만큼 떨어지면 최대로 기욺
  dragElastic: 0.45, // 끌 때 얼마나 고무줄처럼 늘어나는지 (0~1)
} as const;
