// posts 표 한 줄의 모양 (SPEC.md §2)
export type Post = {
  id: number; // 번호
  name: string; // 이름
  message: string; // 한마디
  created_at: string; // 시각 (ISO 문자열)
};

// 글자 수 제한 (SPEC.md §5)
export const NAME_MAX = 20;
export const MESSAGE_MAX = 200;
